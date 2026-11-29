'use strict';
const path = require('path');
const { loadConfig, loadDotEnv } = require('./config');
const { openDatabase } = require('./db');
const { createApp } = require('./app');

loadDotEnv(path.resolve(__dirname, '..', '.env'));

let config;
try {
  config = loadConfig();
} catch (e) {
  console.error(`Configuração inválida: ${e.message}`);
  process.exit(1);
}

const db = openDatabase(config.databasePath);
const app = createApp(db, config);
// Hospedagens sem terminal (ex.: Render): cria a conta da loja no primeiro start, só se ainda não houver nenhuma.
const bootUser = process.env.ADMIN_BOOTSTRAP_USERNAME;
const bootPass = process.env.ADMIN_BOOTSTRAP_PASSWORD;
if (bootUser && bootPass && db.prepare('SELECT COUNT(*) n FROM admins').get().n === 0) {
  try {
    app.locals.auth.createAdmin(bootUser, bootPass, 'owner');
    console.log(`Conta administrativa "${bootUser}" criada. Depois de entrar, remova ADMIN_BOOTSTRAP_PASSWORD do ambiente.`);
  } catch (e) {
    console.error(`Não foi possível criar a conta administrativa: ${e.message}`);
  }
}
app.locals.auth.purgeExpired();
setInterval(() => app.locals.auth.purgeExpired(), 60 * 60 * 1000).unref();

const server = app.listen(config.port, () => {
  console.log(`DoceVida API em http://localhost:${config.port} (${config.production ? 'produção' : 'desenvolvimento'})`);
});

const shutdown = () => server.close(() => { db.close(); process.exit(0); });
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
