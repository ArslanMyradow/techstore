const express = require('express');
const { z } = require('zod');
const { Prisma } = require('@prisma/client');
const prisma = require('../lib/prisma');
const cache = require('../lib/cache');
const { notFound } = require('../lib/httpError');
const { authenticate, requireRole } = require('../middleware/auth');
const { productToDto } = require('../lib/serialize');

const router = express.Router();

/* ---------- Валидация ---------- */

const listQuery = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
    min_price: z.coerce.number().min(0).optional(),
    max_price: z.coerce.number().min(0).optional(),
    min_rating: z.coerce.number().min(0).max(5).optional(),
    sort_by: z.enum(['price', 'title', 'rating']).optional(),
    order: z.enum(['asc', 'desc']).default('asc'),
  })
  .refine((q) => q.min_price === undefined || q.max_price === undefined || q.min_price <= q.max_price, {
    message: 'min_price не может быть больше max_price',
    path: ['min_price'],
  });

const idParam = z.object({ id: z.coerce.number().int().positive() });

const imagesSchema = z.array(z.string().url()).min(3, 'Нужно минимум 3 изображения для слайдера');

const productBody = z.object({
  title: z.string().trim().min(1).max(255),
  short_description: z.string().trim().max(500).nullish(),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1).max(100).default('OTHER'),
  price: z.coerce.number().positive().max(99999999),
  rating: z.coerce.number().min(0).max(5).default(0),
  review_count: z.coerce.number().int().min(0).default(0),
  images: imagesSchema,
  specs: z.record(z.any()).nullish(),
  stock_quantity: z.coerce.number().int().min(0).default(0),
});
const productPatch = productBody.partial();

function toDbData(body) {
  const map = {
    title: 'title',
    short_description: 'shortDescription',
    description: 'description',
    category: 'category',
    price: 'price',
    rating: 'rating',
    review_count: 'reviewCount',
    images: 'images',
    specs: 'specs',
    stock_quantity: 'stockQuantity',
  };
  const data = {};
  for (const [k, v] of Object.entries(body)) {
    if (v === undefined) continue;
    // null для Json-колонки в Prisma задаётся через Prisma.JsonNull
    data[map[k]] = k === 'specs' && v === null ? Prisma.JsonNull : v;
  }
  return data;
}

/* ---------- Поиск / фильтры / сортировка / пагинация — ВСЁ НА УРОВНЕ БД ---------- */

// экранируем спецсимволы LIKE, чтобы "100%" искалось буквально
const escapeLike = (s) => s.replace(/[\\%_]/g, (m) => '\\' + m);

// белый список колонок -> нельзя подставить произвольный SQL через sort_by
const SORT_COLUMNS = { price: 'price', title: 'title', rating: 'rating' };

async function queryCatalog(q) {
  const conditions = [Prisma.sql`deleted_at IS NULL`];

  if (q.search) {
    // LOWER(...) LIKE LOWER(...) -> регистронезависимо независимо от collation (MySQL и TiDB)
    const like = `%${escapeLike(q.search.toLowerCase())}%`;
    conditions.push(Prisma.sql`(LOWER(title) LIKE ${like} OR LOWER(description) LIKE ${like})`);
  }
  if (q.category) conditions.push(Prisma.sql`UPPER(category) = ${q.category.toUpperCase()}`);
  if (q.min_price !== undefined) conditions.push(Prisma.sql`price >= ${q.min_price}`);
  if (q.max_price !== undefined) conditions.push(Prisma.sql`price <= ${q.max_price}`);
  if (q.min_rating !== undefined) conditions.push(Prisma.sql`rating >= ${q.min_rating}`);

  const where = Prisma.join(conditions, ' AND ');

  const dir = q.order === 'desc' ? 'DESC' : 'ASC';
  const orderBy = q.sort_by
    ? Prisma.raw(`${SORT_COLUMNS[q.sort_by]} ${dir}, id ASC`)
    : Prisma.raw('created_at DESC, id DESC');

  // limit/offset — уже проверенные целые числа
  const limit = Prisma.raw(String(q.limit));
  const offset = Prisma.raw(String((q.page - 1) * q.limit));

  const [idRows, countRows] = await Promise.all([
    prisma.$queryRaw`SELECT id FROM products WHERE ${where} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${offset}`,
    prisma.$queryRaw`SELECT COUNT(*) AS total FROM products WHERE ${where}`,
  ]);

  const ids = idRows.map((r) => Number(r.id));
  const total = Number(countRows[0].total);

  // подтягиваем полные записи через Prisma (корректные типы Decimal/JSON) и сохраняем порядок сортировки
  const rows = ids.length ? await prisma.product.findMany({ where: { id: { in: ids } } }) : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const items = ids.map((id) => byId.get(id)).filter(Boolean).map(productToDto);

  return {
    items,
    meta: {
      total_items: total,
      total_pages: Math.ceil(total / q.limit),
      current_page: q.page,
      limit: q.limit,
    },
  };
}

/* ---------- Публичные эндпоинты ---------- */

router.get('/', async (req, res) => {
  const q = listQuery.parse(req.query);

  // ключ строится из ПРОВАЛИДИРОВАННОГО набора параметров (с дефолтами) -> /products и /products?page=1&limit=12 делят один кэш
  const key = await cache.buildKey('products', q);
  const cached = await cache.get(key);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json(cached);
  }

  const result = await queryCatalog(q);
  await cache.set(key, result);
  res.set('X-Cache', 'MISS');
  res.json(result);
});

router.get('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);

  const key = await cache.buildKey('product', { id });
  const cached = await cache.get(key);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json(cached);
  }

  const product = await prisma.product.findFirst({ where: { id, deletedAt: null } });
  if (!product) throw notFound('Товар не найден');

  const dto = productToDto(product);
  await cache.set(key, dto);
  res.set('X-Cache', 'MISS');
  res.json(dto);
});

/* ---------- Admin-only ---------- */

const adminOnly = [authenticate, requireRole('admin')];

router.post('/', adminOnly, async (req, res) => {
  const body = productBody.parse(req.body);
  const product = await prisma.product.create({ data: toDbData(body) });
  await cache.invalidateCatalog();
  res.status(201).json(productToDto(product));
});

router.patch('/:id', adminOnly, async (req, res) => {
  const { id } = idParam.parse(req.params);
  const body = productPatch.parse(req.body);

  const exists = await prisma.product.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  if (!exists) throw notFound('Товар не найден');

  const product = await prisma.product.update({ where: { id }, data: toDbData(body) });
  await cache.invalidateCatalog();
  res.json(productToDto(product));
});

// Soft-delete: ставим deleted_at, убираем товар из чужих корзин (внешние ключи), сбрасываем кэш
router.delete('/:id', adminOnly, async (req, res) => {
  const { id } = idParam.parse(req.params);

  const exists = await prisma.product.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  if (!exists) throw notFound('Товар не найден');

  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { productId: id } }),
    prisma.product.update({ where: { id }, data: { deletedAt: new Date() } }),
  ]);
  await cache.invalidateCatalog();
  res.status(204).end();
});

module.exports = router;
