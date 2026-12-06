const bearer = [{ bearerAuth: [] }];
const err = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const json = (schema) => ({ 'application/json': { schema } });
const idPath = (name = 'id', description = 'ID') => ({
  name, in: 'path', required: true, description, schema: { type: 'integer' },
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'TechStore API',
    version: '2.0.0',
    description:
      'REST API интернет-магазина. Express + MySQL (Prisma) + Memcached.\n\n' +
      'Авторизация: `POST /api/auth/login` → скопируйте `token` → кнопка **Authorize** → вставьте токен.',
  },
  servers: [{ url: '/', description: 'Текущий сервер' }],
  tags: [{ name: 'Auth' }, { name: 'Products' }, { name: 'Cart' }, { name: 'Uploads' }],
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Регистрация (роль customer)',
        requestBody: { required: true, content: json(ref('Credentials')) },
        responses: { 201: { description: 'Создан', content: json(ref('AuthResponse')) }, 400: err('Ошибка валидации'), 409: err('Email занят') },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Вход, выдаёт JWT',
        requestBody: { required: true, content: json(ref('Credentials')) },
        responses: { 200: { description: 'OK', content: json(ref('AuthResponse')) }, 401: err('Неверные данные') },
      },
    },
    '/api/auth/me': {
      get: { tags: ['Auth'], summary: 'Текущий пользователь', security: bearer, responses: { 200: { description: 'OK' }, 401: err('Нет токена') } },
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'Каталог: поиск, фильтры, сортировка, пагинация (на уровне БД, кэшируется)',
        description: 'Заголовок ответа `X-Cache: HIT|MISS` показывает, взят ли ответ из Memcached.',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12, minimum: 1, maximum: 100 } },
          { name: 'search', in: 'query', description: 'Подстрока в названии/описании, без учёта регистра', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string', example: 'AUDIO' } },
          { name: 'min_price', in: 'query', schema: { type: 'number' } },
          { name: 'max_price', in: 'query', schema: { type: 'number' } },
          { name: 'min_rating', in: 'query', schema: { type: 'number', minimum: 0, maximum: 5 } },
          { name: 'sort_by', in: 'query', schema: { type: 'string', enum: ['price', 'title', 'rating'] } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'asc' } },
        ],
        responses: { 200: { description: 'OK', content: json(ref('ProductList')) }, 400: err('Некорректные параметры') },
      },
      post: {
        tags: ['Products'], summary: 'Создать товар (admin)', security: bearer,
        requestBody: { required: true, content: json(ref('ProductInput')) },
        responses: { 201: { description: 'Создан', content: json(ref('Product')) }, 400: err('Валидация'), 401: err('Нет токена'), 403: err('Не admin') },
      },
    },
    '/api/products/{id}': {
      parameters: [idPath()],
      get: { tags: ['Products'], summary: 'Товар по id', responses: { 200: { description: 'OK', content: json(ref('Product')) }, 404: err('Не найден') } },
      patch: {
        tags: ['Products'], summary: 'Изменить товар (admin)', security: bearer,
        requestBody: { required: true, content: json(ref('ProductInput')) },
        responses: { 200: { description: 'OK', content: json(ref('Product')) }, 403: err('Не admin'), 404: err('Не найден') },
      },
      delete: {
        tags: ['Products'], summary: 'Удалить товар (admin, soft-delete + сброс кэша)', security: bearer,
        responses: { 204: { description: 'Удалён' }, 401: err('Нет токена'), 403: err('Не admin'), 404: err('Не найден') },
      },
    },
    '/api/cart': {
      get: { tags: ['Cart'], summary: 'Моя корзина с итогами', security: bearer, responses: { 200: { description: 'OK', content: json(ref('Cart')) }, 401: err('Нет токена') } },
    },
    '/api/cart/items': {
      post: {
        tags: ['Cart'], summary: 'Добавить товар в корзину', security: bearer,
        requestBody: { required: true, content: json({ type: 'object', required: ['product_id'], properties: { product_id: { type: 'integer' }, quantity: { type: 'integer', default: 1 } } }) },
        responses: { 201: { description: 'OK', content: json(ref('Cart')) }, 400: err('Нет на складе / валидация'), 404: err('Товар не найден') },
      },
    },
    '/api/cart/items/{id}': {
      parameters: [idPath('id', 'ID позиции корзины (CartItem)')],
      patch: {
        tags: ['Cart'], summary: 'Изменить количество', security: bearer,
        requestBody: { required: true, content: json({ type: 'object', required: ['quantity'], properties: { quantity: { type: 'integer', minimum: 1 } } }) },
        responses: { 200: { description: 'OK', content: json(ref('Cart')) }, 404: err('Позиция не найдена') },
      },
      delete: { tags: ['Cart'], summary: 'Удалить позицию', security: bearer, responses: { 200: { description: 'OK', content: json(ref('Cart')) }, 404: err('Позиция не найдена') } },
    },
    '/api/cart/apply-promo': {
      post: {
        tags: ['Cart'], summary: 'Применить промокод (SAVE10 = -10%)', security: bearer,
        requestBody: { required: true, content: json({ type: 'object', required: ['code'], properties: { code: { type: 'string', example: 'SAVE10' } } }) },
        responses: { 200: { description: 'Применён, возвращает корзину с итогом', content: json(ref('Cart')) }, 400: err('Неверный промокод') },
      },
    },
    '/api/uploads/images': {
      post: {
        tags: ['Uploads'], summary: 'Загрузить изображения в Cloudinary (admin)', security: bearer,
        requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { images: { type: 'array', items: { type: 'string', format: 'binary' } } } } } } },
        responses: { 201: { description: 'URL загруженных файлов', content: json({ type: 'object', properties: { urls: { type: 'array', items: { type: 'string' } } } }) }, 503: err('Cloudinary не настроен') },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { error: { type: 'object', properties: { message: { type: 'string' }, details: {} } } } },
      Credentials: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', example: 'user@example.com' }, password: { type: 'string', minLength: 8, example: 'Password123' } } },
      User: { type: 'object', properties: { id: { type: 'integer' }, email: { type: 'string' }, role: { type: 'string', enum: ['customer', 'admin'] }, created_at: { type: 'string', format: 'date-time' } } },
      AuthResponse: { type: 'object', properties: { user: ref('User'), token: { type: 'string' } } },
      Product: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, title: { type: 'string' }, short_description: { type: 'string', nullable: true },
          description: { type: 'string' }, category: { type: 'string' }, price: { type: 'number' }, rating: { type: 'number' },
          review_count: { type: 'integer' }, images: { type: 'array', items: { type: 'string' } }, specs: { type: 'object' },
          stock_quantity: { type: 'integer' }, created_at: { type: 'string', format: 'date-time' },
        },
      },
      ProductInput: {
        type: 'object', required: ['title', 'description', 'price', 'images'],
        properties: {
          title: { type: 'string' }, short_description: { type: 'string' }, description: { type: 'string' }, category: { type: 'string', example: 'AUDIO' },
          price: { type: 'number', example: 99.99 }, rating: { type: 'number', example: 4.5 }, review_count: { type: 'integer' },
          images: { type: 'array', minItems: 3, items: { type: 'string', format: 'uri' } }, specs: { type: 'object' }, stock_quantity: { type: 'integer', example: 10 },
        },
      },
      ProductList: {
        type: 'object',
        properties: {
          items: { type: 'array', items: ref('Product') },
          meta: { type: 'object', properties: { total_items: { type: 'integer' }, total_pages: { type: 'integer' }, current_page: { type: 'integer' }, limit: { type: 'integer' } } },
        },
      },
      Cart: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          items: { type: 'array', items: { type: 'object', properties: { id: { type: 'integer' }, quantity: { type: 'integer' }, line_total: { type: 'number' }, product: ref('Product') } } },
          promo_code: { type: 'object', nullable: true, properties: { code: { type: 'string' }, discount_percentage: { type: 'integer' } } },
          subtotal: { type: 'number' }, discount: { type: 'number' }, total: { type: 'number' },
        },
      },
    },
  },
};
