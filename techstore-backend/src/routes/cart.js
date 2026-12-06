const express = require('express');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { badRequest, notFound } = require('../lib/httpError');
const { authenticate, requireRole } = require('../middleware/auth');
const { productToDto, round2 } = require('../lib/serialize');

const router = express.Router();

// Корзина доступна только залогиненному покупателю (admin тоже может — но по ТЗ это функция customer)
router.use(authenticate, requireRole('customer', 'admin'));

const idParam = z.object({ id: z.coerce.number().int().positive() });
const addBody = z.object({
  product_id: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(100).default(1),
});
const patchBody = z.object({ quantity: z.coerce.number().int().min(1).max(100) });
const promoBody = z.object({ code: z.string().trim().min(1).max(50) });

const cartInclude = {
  promoCode: true,
  items: { orderBy: { id: 'asc' }, include: { product: true } },
};

async function getOrCreateCart(userId) {
  return (
    (await prisma.cart.findUnique({ where: { userId }, include: cartInclude })) ||
    (await prisma.cart.create({ data: { userId }, include: cartInclude }))
  );
}

/** Собирает ответ корзины и считает итоги (скидка только если промокод активен). */
function cartToDto(cart) {
  const items = cart.items
    .filter((i) => !i.product.deletedAt)
    .map((i) => {
      const price = Number(i.product.price);
      return {
        id: i.id,
        quantity: i.quantity,
        line_total: round2(price * i.quantity),
        product: productToDto(i.product),
      };
    });

  const subtotal = round2(items.reduce((s, i) => s + i.line_total, 0));
  const promo = cart.promoCode && cart.promoCode.isActive ? cart.promoCode : null;
  const discountPct = promo ? promo.discountPercentage : 0;
  const discount = round2((subtotal * discountPct) / 100);

  return {
    id: cart.id,
    items,
    promo_code: promo ? { code: promo.code, discount_percentage: promo.discountPercentage } : null,
    subtotal,
    discount,
    total: round2(subtotal - discount),
  };
}

const reload = async (userId) => cartToDto(await getOrCreateCart(userId));

router.get('/', async (req, res) => {
  res.json(await reload(req.user.id));
});

router.post('/items', async (req, res) => {
  const { product_id, quantity } = addBody.parse(req.body);

  const product = await prisma.product.findFirst({ where: { id: product_id, deletedAt: null } });
  if (!product) throw notFound('Товар не найден');

  const cart = await getOrCreateCart(req.user.id);
  const existing = cart.items.find((i) => i.productId === product_id);
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stockQuantity) {
    throw badRequest(`На складе только ${product.stockQuantity} шт.`);
  }

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId: product_id, quantity } });
  }
  res.status(201).json(await reload(req.user.id));
});

// :id — это id позиции корзины (CartItem), а не товара
async function findOwnItem(userId, itemId) {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    include: { product: true },
  });
  if (!item) throw notFound('Позиция корзины не найдена');
  return item;
}

router.patch('/items/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { quantity } = patchBody.parse(req.body);

  const item = await findOwnItem(req.user.id, id);
  if (quantity > item.product.stockQuantity) throw badRequest(`На складе только ${item.product.stockQuantity} шт.`);

  await prisma.cartItem.update({ where: { id }, data: { quantity } });
  res.json(await reload(req.user.id));
});

router.delete('/items/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);
  await findOwnItem(req.user.id, id);
  await prisma.cartItem.delete({ where: { id } });
  res.json(await reload(req.user.id));
});

// Валидация промокода (SAVE10 и любые активные из БД) + расчёт итога. Промокод запоминается в корзине.
router.post('/apply-promo', async (req, res) => {
  const { code } = promoBody.parse(req.body);

  const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });
  if (!promo || !promo.isActive) throw badRequest('Неверный или неактивный промокод');

  const cart = await getOrCreateCart(req.user.id);
  await prisma.cart.update({ where: { id: cart.id }, data: { promoCodeId: promo.id } });

  res.json({ message: `Промокод ${promo.code} применён: скидка ${promo.discountPercentage}%`, ...(await reload(req.user.id)) });
});

module.exports = router;
