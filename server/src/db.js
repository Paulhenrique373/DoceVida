'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');

// Usa o better-sqlite3 quando ele estiver instalado; se não der para compilá-lo (ex.: Termux/Android),
// usa o SQLite que já vem dentro do Node (node:sqlite, Node 22.5+), com a mesma interface.
function loadDatabase() {
  if (process.env.DV_FORCE_NODE_SQLITE !== '1') {
    try { return require('better-sqlite3'); } catch (e) { /* cai para o node:sqlite */ }
  }
  let DatabaseSync;
  try { ({ DatabaseSync } = require('node:sqlite')); } catch (e) {
    throw new Error('Nenhum SQLite disponível: instale o better-sqlite3 ou use Node 22.5 ou mais novo.');
  }
  return class NodeSqliteDatabase {
    constructor(file) { this.raw = new DatabaseSync(file); this.depth = 0; }
    exec(sql) { return this.raw.exec(sql); }
    prepare(sql) {
      const st = this.raw.prepare(sql);
      // O node:sqlite é mais rígido que o better-sqlite3: undefined vira null e booleano vira 0/1.
      const fix = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);
      const args = (a) => a.map((v) => (v && typeof v === 'object' && !Buffer.isBuffer(v) && !(v instanceof Uint8Array)
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : fix(v)));
      return {
        run: (...a) => st.run(...args(a)),
        get: (...a) => st.get(...args(a)),
        all: (...a) => st.all(...args(a)),
      };
    }
    pragma(text) { return this.raw.prepare(`PRAGMA ${text}`).all(); }
    close() { this.raw.close(); }
    transaction(fn) {
      const make = (begin) => (...args) => {
        const nested = this.depth > 0;
        const name = `dv_sp_${this.depth}`;
        this.raw.exec(nested ? `SAVEPOINT ${name}` : begin);
        this.depth += 1;
        try {
          const result = fn(...args);
          this.depth -= 1;
          this.raw.exec(nested ? `RELEASE ${name}` : 'COMMIT');
          return result;
        } catch (err) {
          this.depth -= 1;
          if (nested) { this.raw.exec(`ROLLBACK TO ${name}`); this.raw.exec(`RELEASE ${name}`); } else { this.raw.exec('ROLLBACK'); }
          throw err;
        }
      };
      const run = make('BEGIN');
      run.deferred = run;
      run.immediate = make('BEGIN IMMEDIATE');
      run.exclusive = make('BEGIN EXCLUSIVE');
      return run;
    }
  };
}
const Database = loadDatabase();

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_cents INTEGER CHECK (price_cents IS NULL OR (price_cents >= 0 AND price_cents <= 100000000)),
  available INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0,1)),
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  request_hash TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  contact_preference TEXT NOT NULL,
  fulfillment TEXT NOT NULL CHECK (fulfillment IN ('retirada','entrega')),
  address TEXT,
  notes TEXT,
  subtotal_cents INTEGER,
  delivery_fee_cents INTEGER,
  total_cents INTEGER,
  price_pending INTEGER NOT NULL CHECK (price_pending IN (0,1)),
  status TEXT NOT NULL CHECK (status IN ('received','confirmed','preparing','completed','cancelled')),
  scheduled_date TEXT,
  scheduled_slot TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  unit_price_cents INTEGER,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  line_total_cents INTEGER
);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('status','note')),
  from_status TEXT,
  to_status TEXT,
  note TEXT,
  admin_id INTEGER,
  admin_username TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_order ON order_events(order_id);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','staff')),
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rewards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('discount','plush')),
  percent INTEGER,
  level INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  redeemed_order_id INTEGER
);
`;

function openDatabaseRaw(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  if (file !== ':memory:') db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(SCHEMA);
  migrate(db);
  seedCatalog(db);
  return db;
}

// Bancos criados antes da agenda ganham as colunas novas (pedidos antigos ficam sem data agendada).
function migrate(db) {
  const cols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
  if (!cols.includes('scheduled_date')) db.exec('ALTER TABLE orders ADD COLUMN scheduled_date TEXT');
  if (!cols.includes('scheduled_slot')) db.exec('ALTER TABLE orders ADD COLUMN scheduled_slot TEXT');
  if (!cols.includes('discount_cents')) db.exec('ALTER TABLE orders ADD COLUMN discount_cents INTEGER');
  if (!cols.includes('coupon_code')) db.exec('ALTER TABLE orders ADD COLUMN coupon_code TEXT');
  db.exec('CREATE INDEX IF NOT EXISTS idx_orders_scheduled ON orders(scheduled_date)');
}

// Cadastra produtos novos do catálogo-base SEM sobrescrever preço/disponibilidade já ajustados pela loja.
function seedCatalog(db) {
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'catalog.seed.json'), 'utf8'));
  const insert = db.prepare('INSERT OR IGNORE INTO products (id, name, price_cents, available, updated_at) VALUES (?, ?, ?, 1, ?)');
  const now = new Date().toISOString();
  db.transaction(() => seed.forEach((p) => insert.run(p.id, p.name, Number.isInteger(p.priceCents) ? p.priceCents : null, now)))();
}

// ---------- Cópia de segurança no Firestore (só liga quando FIREBASE_SERVICE_ACCOUNT existe) ----------
// Na Render gratuita o disco é apagado quando o site dorme/atualiza. Então: ao ligar, baixa a última cópia;
// depois, a cada mudança no banco, envia uma cópia nova (e uma última ao desligar).
const BACKUP_SCRIPT = path.join(__dirname, 'backup.js');
const SAVE_EVERY_MS = Number(process.env.DV_BACKUP_INTERVAL_MS) || 8000;
const sqlQuote = (p) => p.replace(/'/g, "''");
const totalChanges = (db) => db.prepare('SELECT total_changes() AS n').get().n;

function openDatabase(file) {
  const state = { configured: false, enabled: false, restored: null, lastSave: null, lastError: null };
  if (file !== ':memory:' && (process.env.FIREBASE_SERVICE_ACCOUNT || '').trim()) {
    state.configured = true;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    try {
      execFileSync(process.execPath, [BACKUP_SCRIPT, 'restore', file], { timeout: 60000, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
      state.enabled = true; state.restored = true;
      console.log('Backup: banco restaurado do Firestore.');
    } catch (e) {
      if (e.status === 10) {
        state.enabled = true; state.restored = false;
        console.log('Backup: ainda não existe cópia no Firestore (primeira vez); começando um banco novo.');
      } else {
        // Por segurança NÃO envia cópias nesta execução: um banco vazio não pode sobrescrever a cópia boa.
        state.lastError = String(e.stderr || e.message).trim().slice(0, 300);
        console.error(`Backup DESLIGADO nesta execução (falha ao restaurar): ${state.lastError}`);
      }
    }
  }
  const db = openDatabaseRaw(file);
  if (state.enabled) attachBackup(db, state);
  db.backupStatus = () => ({ configured: state.configured, enabled: state.enabled, restored: state.restored, lastSave: state.lastSave, problem: Boolean(state.lastError) });
  return db;
}

function attachBackup(db, state) {
  let lastSaved = totalChanges(db);
  let inFlight = false;
  const snapshot = () => {
    const tmp = path.join(os.tmpdir(), `dv-snap-${process.pid}-${Date.now()}.db`);
    db.exec(`VACUUM INTO '${sqlQuote(tmp)}'`);
    return tmp;
  };
  const tick = () => {
    if (inFlight) return;
    const n = totalChanges(db);
    if (n === lastSaved) return;
    let tmp;
    try { tmp = snapshot(); } catch (e) { state.lastError = e.message; return; }
    inFlight = true;
    execFile(process.execPath, [BACKUP_SCRIPT, 'save', tmp, String(Date.now())], { timeout: 90000, env: process.env }, (err, out, errOut) => {
      inFlight = false;
      fs.rmSync(tmp, { force: true });
      if (err) {
        state.lastError = String(errOut || err.message).trim().slice(0, 300);
        console.error(`Backup: falha ao salvar: ${state.lastError}`);
      } else {
        lastSaved = n; state.lastSave = new Date().toISOString(); state.lastError = null;
      }
    });
  };
  const timer = setInterval(tick, SAVE_EVERY_MS);
  timer.unref();
  const realClose = db.close.bind(db);
  db.close = () => {
    clearInterval(timer);
    try {
      if (totalChanges(db) !== lastSaved) {
        const tmp = snapshot();
        try {
          execFileSync(process.execPath, [BACKUP_SCRIPT, 'save', tmp, String(Date.now())], { timeout: 25000, env: process.env, stdio: 'ignore' });
          state.lastSave = new Date().toISOString();
        } finally { fs.rmSync(tmp, { force: true }); }
      }
    } catch (e) {
      console.error(`Backup: não consegui salvar ao desligar: ${e.message}`);
    }
    return realClose();
  };
}

module.exports = { openDatabase, Database };
