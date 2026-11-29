'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, key, validOrder, api, setPrices } = require('./helpers');

const claim = (ctx, over = {}) => api(ctx.base, '/api/game/reward', {
  method: 'POST', body: { phone: '(11) 91234-5678', level: 5, choice: 'discount', ...over },
});
const order = (ctx, body) => api(ctx.base, '/api/orders', { method: 'POST', headers: { 'Idempotency-Key': key() }, body });

test('prêmio exige fase mínima, telefone e escolha válidos', async () => {
  const ctx = await startServer();
  try {
    assert.equal((await claim(ctx, { level: 4 })).status, 422);
    assert.equal((await claim(ctx, { phone: '123' })).status, 400);
    assert.equal((await claim(ctx, { choice: 'dinheiro' })).status, 400);
    assert.equal((await claim(ctx, { extra: 1 })).status, 400);
  } finally { await ctx.close(); }
});

test('gera um prêmio por telefone e a escolha não muda', async () => {
  const ctx = await startServer();
  try {
    const a = await claim(ctx);
    assert.equal(a.status, 201);
    assert.match(a.json.reward.code, /^DOCE10-[A-Z2-9]{4}$/);
    const b = await claim(ctx, { choice: 'plush' });
    assert.equal(b.status, 200);
    assert.equal(b.json.alreadyClaimed, true);
    assert.equal(b.json.reward.code, a.json.reward.code);
    assert.equal(b.json.reward.kind, 'discount');
  } finally { await ctx.close(); }
});

test('cupom de 10% é calculado no servidor, vale uma vez e só para o mesmo telefone', async () => {
  const ctx = await startServer({ deliveryFeeCents: 800 });
  try {
    setPrices(ctx.db, 1000);
    const { json: { reward } } = await claim(ctx);
    const body = validOrder({ fulfillment: 'entrega', address: 'Rua das Flores, 123, Cidade Tiradentes', couponCode: reward.code.toLowerCase() });
    const other = await order(ctx, { ...body, customer: { name: 'Outra Pessoa', phone: '11999990000' } });
    assert.equal(other.status, 422);
    const ok = await order(ctx, body);
    assert.equal(ok.status, 201);
    assert.equal(ok.json.order.subtotalCents, 2000);
    assert.equal(ok.json.order.discountCents, 200);
    assert.equal(ok.json.order.deliveryFeeCents, 800);
    assert.equal(ok.json.order.totalCents, 2600);
    assert.equal(ok.json.order.couponCode, reward.code);
    const again = await order(ctx, body);
    assert.equal(again.status, 422);
  } finally { await ctx.close(); }
});

test('cupom de pelúcia não muda o total e deixa aviso para a loja', async () => {
  const ctx = await startServer();
  try {
    setPrices(ctx.db, 1000);
    const { json: { reward } } = await claim(ctx, { choice: 'plush' });
    assert.match(reward.code, /^PELUCIA-/);
    const ok = await order(ctx, validOrder({ couponCode: reward.code }));
    assert.equal(ok.status, 201);
    assert.equal(ok.json.order.totalCents, 2000);
    assert.equal(ok.json.order.discountCents, null);
    const ev = ctx.db.prepare("SELECT note FROM order_events WHERE kind = 'note'").all();
    assert.ok(ev.some((e) => e.note.includes('pelúcia')));
  } finally { await ctx.close(); }
});

test('cupom inexistente ou vencido é recusado', async () => {
  const ctx = await startServer();
  try {
    setPrices(ctx.db, 1000);
    assert.equal((await order(ctx, validOrder({ couponCode: 'DOCE10-ZZZZ' }))).status, 422);
    const { json: { reward } } = await claim(ctx);
    ctx.db.prepare('UPDATE rewards SET expires_at = ? WHERE code = ?').run('2020-01-01T00:00:00.000Z', reward.code);
    assert.equal((await order(ctx, validOrder({ couponCode: reward.code }))).status, 422);
  } finally { await ctx.close(); }
});
