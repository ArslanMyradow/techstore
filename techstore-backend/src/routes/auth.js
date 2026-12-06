const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const prisma = require('../lib/prisma');
const { conflict, unauthorized } = require('../lib/httpError');
const { authenticate, signToken } = require('../middleware/auth');
const { userToDto } = require('../lib/serialize');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Слишком много попыток, попробуйте позже' } },
});

const credentials = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email').max(255),
  password: z.string().min(8, 'Пароль минимум 8 символов').max(72, 'Пароль максимум 72 символа'),
});

// Роль при регистрации всегда customer — админа нельзя создать через публичный API
router.post('/register', authLimiter, async (req, res) => {
  const { email, password } = credentials.parse(req.body);

  if (await prisma.user.findUnique({ where: { email } })) throw conflict('Пользователь с таким email уже существует');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash, role: 'customer' } });

  res.status(201).json({ user: userToDto(user), token: signToken(user) });
});

router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = credentials.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  // одинаковое сообщение для "нет пользователя" и "неверный пароль" — не раскрываем, какие email есть в базе
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw unauthorized('Неверный email или пароль');

  res.json({ user: userToDto(user), token: signToken(user) });
});

router.get('/me', authenticate, (req, res) => {
  res.json({ user: userToDto(req.user) });
});

module.exports = router;
