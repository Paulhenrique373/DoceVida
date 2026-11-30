'use strict';
// Cópia de segurança do banco de pedidos/cupons no Firestore (plano gratuito do Firebase).
// Motivo: na hospedagem gratuita da Render os arquivos do servidor são apagados quando o site dorme ou é atualizado.
// Sem dependências novas: usa a API REST do Firestore com a conta de serviço (FIREBASE_SERVICE_ACCOUNT).
//
// Uso interno (chamado pelo db.js):
//   node backup.js restore <arquivo.db>        -> baixa a cópia e grava em <arquivo.db>   (saída 10 = ainda não existe cópia)
//   node backup.js save <snapshot.db> <versão> -> envia o snapshot
const crypto = require('crypto');
const fs = require('fs');
const zlib = require('zlib');

const COLLECTION = 'docevida_backup';
const CHUNK_BYTES = 600 * 1024; // cada documento do Firestore aceita até 1 MiB; base64 aumenta 33%
const MAX_CHUNKS = 14;

function loadCredentials(env = process.env) {
  const raw = (env.FIREBASE_SERVICE_ACCOUNT || '').trim();
  if (!raw) return null;
  const text = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
  let cred;
  try {
    cred = JSON.parse(text);
  } catch (e) {
    // colagem com quebras de linha reais dentro da chave privada
    const pick = (k) => (text.match(new RegExp(`"${k}"\\s*:\\s*"([\\s\\S]*?)"\\s*[,}]`)) || [])[1];
    cred = { client_email: pick('client_email'), project_id: pick('project_id'), private_key: (pick('private_key') || '').replace(/\\n/g, '\n'), token_uri: pick('token_uri') };
  }
  if (!cred.client_email || !cred.private_key || !cred.project_id) throw new Error('FIREBASE_SERVICE_ACCOUNT incompleto (faltam client_email, private_key ou project_id).');
  return cred;
}

async function accessToken(cred) {
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const aud = cred.token_uri || 'https://oauth2.googleapis.com/token';
  const unsigned = `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc({ iss: cred.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud, iat: now, exp: now + 3600 })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(cred.private_key).toString('base64url');
  const res = await fetch(aud, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`Google recusou a chave (${res.status}): ${data.error_description || data.error || 'sem detalhe'}`);
  return data.access_token;
}

function client(cred, base) {
  const root = `projects/${cred.project_id}/databases/(default)/documents`;
  let token;
  const call = async (suffix, body) => {
    token = token || (await accessToken(cred));
    const res = await fetch(`${base}/v1/${root}${suffix}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || (Array.isArray(data) && data[0]?.error?.message) || `HTTP ${res.status}`;
      throw new Error(`Firestore: ${msg} (crie o banco em Firebase > Firestore Database se ainda não existir)`);
    }
    return data;
  };
  const name = (id) => `${root}/${COLLECTION}/${id}`;
  const readMeta = async () => {
    const r = await call(':batchGet', { documents: [name('meta')] });
    const e = Array.isArray(r) ? r[0] : null;
    if (!e || e.missing || !e.found) return null;
    const f = e.found.fields || {};
    return { chunks: Number(f.chunks?.integerValue || 0), sha256: f.sha256?.stringValue, version: Number(f.version?.integerValue || 0) };
  };
  return { call, name, readMeta };
}

async function restore(cred, base) {
  const c = client(cred, base);
  const meta = await c.readMeta();
  if (!meta) return null;
  const names = Array.from({ length: meta.chunks }, (_, i) => c.name(`chunk_${i}`));
  const r = await c.call(':batchGet', { documents: names });
  const byName = new Map();
  for (const e of r) if (e.found) byName.set(e.found.name, Buffer.from(e.found.fields.data.bytesValue, 'base64'));
  const parts = names.map((n) => byName.get(n));
  if (parts.some((p) => !p)) throw new Error('Cópia incompleta no Firestore.');
  const gz = Buffer.concat(parts);
  if (crypto.createHash('sha256').update(gz).digest('hex') !== meta.sha256) throw new Error('Cópia corrompida (conferência falhou).');
  return zlib.gunzipSync(gz);
}

async function save(cred, base, dbBuffer, version) {
  const c = client(cred, base);
  const old = await c.readMeta();
  if (old && old.version > version) return 'newer-exists'; // outra cópia mais nova já foi enviada
  const gz = zlib.gzipSync(dbBuffer, { level: 9 });
  const chunks = Math.max(1, Math.ceil(gz.length / CHUNK_BYTES));
  if (chunks > MAX_CHUNKS) throw new Error('Banco grande demais para a cópia no Firestore gratuito.');
  const writes = [];
  for (let i = 0; i < chunks; i += 1) {
    writes.push({ update: { name: c.name(`chunk_${i}`), fields: { data: { bytesValue: gz.subarray(i * CHUNK_BYTES, (i + 1) * CHUNK_BYTES).toString('base64') } } } });
  }
  writes.push({
    update: {
      name: c.name('meta'),
      fields: {
        chunks: { integerValue: String(chunks) },
        bytes: { integerValue: String(dbBuffer.length) },
        sha256: { stringValue: crypto.createHash('sha256').update(gz).digest('hex') },
        version: { integerValue: String(version) },
        updatedAt: { timestampValue: new Date().toISOString() },
      },
    },
  });
  if (old) for (let i = chunks; i < old.chunks; i += 1) writes.push({ delete: c.name(`chunk_${i}`) });
  await c.call(':commit', { writes });
  return 'saved';
}

async function main() {
  const [cmd, file, ver] = process.argv.slice(2);
  const cred = loadCredentials();
  if (!cred) { console.error('FIREBASE_SERVICE_ACCOUNT não definido.'); process.exit(1); }
  const base = process.env.FIRESTORE_BASE_URL || 'https://firestore.googleapis.com';
  if (cmd === 'restore') {
    let buf = null;
    let lastErr;
    for (let i = 0; i < 3 && buf === null; i += 1) {
      try { buf = await restore(cred, base); lastErr = null; break; } catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); }
    }
    if (lastErr) throw lastErr;
    if (buf === null) process.exit(10);
    for (const ext of ['-wal', '-shm']) fs.rmSync(file + ext, { force: true });
    fs.writeFileSync(file, buf);
    return;
  }
  if (cmd === 'save') {
    const out = await save(cred, base, fs.readFileSync(file), Number(ver) || Date.now());
    console.log(out);
    return;
  }
  throw new Error('Comando desconhecido.');
}

if (require.main === module) {
  main().then(() => process.exit(0), (e) => { console.error(e.message); process.exit(1); });
}

module.exports = { loadCredentials, restore, save };
