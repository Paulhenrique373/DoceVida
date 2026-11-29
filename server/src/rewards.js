'use strict';
const crypto = require('crypto');
const { AppError } = require('./errors');

// Regras do prêmio do DocesMatch (ajuste aqui se a loja quiser mudar).
const REWARD_RULES = {
  minLevel: 5,          // fase concluída necessária para ganhar o prêmio
  discountPercent: 10,  // % de desconto sobre o valor dos produtos (não vale sobre a entrega)
  validDays: 7,         // validade do cupom
};
const KINDS = ['discount', 'plush'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function normalizePhone(value) {
  let digits = typeof value === 'string' ? value.replace(/\D/g, '') : '';
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
  return digits;
}

function newRewardCode(kind) {
  const bytes = crypto.randomBytes(4);
  const tail = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `${kind === 'plush' ? 'PELUCIA' : 'DOCE10'}-${tail}`;
}

function createRewardsService(db) {
  const byPhone = db.prepare('SELECT * FROM rewards WHERE phone = ?');
  const byCode = db.prepare('SELECT * FROM rewards WHERE code = ?');
  const insert = db.prepare(`INSERT INTO rewards (code, phone, kind, percent, level, created_at, expires_at)
    VALUES (@code, @phone, @kind, @percent, @level, @now, @expires)`);

  const view = (r) => ({
    code: r.code,
    kind: r.kind,
    percent: r.percent,
    expiresAt: r.expires_at,
    used: r.redeemed_order_id != null,
    expired: new Date(r.expires_at).getTime() < Date.now(),
  });

  // Gera (ou devolve) o prêmio de um telefone. Um prêmio por telefone; a escolha não muda depois.
  function claim(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError(400, 'invalid_body', 'Dados inválidos.');
    const extra = Object.keys(body).filter((k) => !['phone', 'level', 'choice'].includes(k));
    if (extra.length) throw new AppError(400, 'forbidden_field', 'Dados não permitidos.');
    const phone = normalizePhone(body.phone);
    if (phone.length < 10 || phone.length > 11) throw new AppError(400, 'validation_error', 'Informe um telefone válido com DDD.', { phone: 'Informe um telefone válido com DDD.' });
    if (!KINDS.includes(body.choice)) throw new AppError(400, 'validation_error', 'Escolha entre desconto ou pelúcia.', { choice: 'Escolha entre desconto ou pelúcia.' });
    if (!Number.isInteger(body.level) || body.level < REWARD_RULES.minLevel || body.level > 999) {
      throw new AppError(422, 'level_too_low', `Conclua a fase ${REWARD_RULES.minLevel} para ganhar o prêmio.`);
    }
    return db.transaction(() => {
      const existing = byPhone.get(phone);
      if (existing) return { reward: view(existing), alreadyClaimed: true };
      const now = new Date();
      const expires = new Date(now.getTime() + REWARD_RULES.validDays * 86400000).toISOString();
      let code;
      for (let i = 0; i < 8; i += 1) { code = newRewardCode(body.choice); if (!byCode.get(code)) break; }
      insert.run({
        code, phone, kind: body.choice, percent: body.choice === 'discount' ? REWARD_RULES.discountPercent : null,
        level: body.level, now: now.toISOString(), expires,
      });
      return { reward: view(byCode.get(code)), alreadyClaimed: false };
    }).immediate();
  }

  // Confere o cupom na hora do pedido: tem que existir, ser do mesmo telefone, estar no prazo e não ter sido usado.
  function assertUsable(code, phone) {
    const r = byCode.get(code);
    const bad = (m) => new AppError(422, 'coupon_invalid', m, { coupon: m });
    if (!r) throw bad('Cupom não encontrado. Confira o código.');
    if (r.phone !== phone) throw bad('Este cupom pertence a outro telefone.');
    if (r.redeemed_order_id != null) throw bad('Este cupom já foi usado.');
    if (new Date(r.expires_at).getTime() < Date.now()) throw bad('Este cupom venceu.');
    return r;
  }

  const markRedeemed = db.prepare('UPDATE rewards SET redeemed_order_id = ? WHERE id = ? AND redeemed_order_id IS NULL');

  return { claim, assertUsable, markRedeemed: (id, orderId) => markRedeemed.run(orderId, id).changes === 1, REWARD_RULES };
}

module.exports = { createRewardsService, REWARD_RULES, normalizePhone };
