const jwt = require('jsonwebtoken');
const config = require('../config');
const prisma = require('../lib/prisma');
const { unauthorized, forbidden } = require('../lib/httpError');

/** Проверяет заголовок Authorization: Bearer <token> и кладёт пользователя в req.user */
async function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Нужен заголовок Authorization: Bearer <token>');

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch {
    throw unauthorized('Токен недействителен или истёк');
  }

  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
  if (!user) throw unauthorized('Пользователь не найден');
  req.user = user;
  next();
}

/** RBAC: пропускает только перечисленные роли. Использовать ПОСЛЕ authenticate. */
const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) throw forbidden('Доступ только для: ' + roles.join(', '));
    next();
  };

function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwt.secret, {
    subject: String(user.id),
    expiresIn: config.jwt.expiresIn,
  });
}

module.exports = { authenticate, requireRole, signToken };
