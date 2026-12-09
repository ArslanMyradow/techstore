# TechStore
<img width="580" height="386" alt="bc56f3856f7cc17e6c151f358d35acd0" src="https://github.com/user-attachments/assets/5a912c0e-1147-41a2-b952-493ffa961d72" />


Интернет-магазин: статический фронтенд (HTML/CSS/JS) + REST API в папке [`techstore-backend`](./techstore-backend).

**Стек (Вариант 1):** Node.js 22 · Express 5 · MySQL 8 · Prisma ORM · Memcached · JWT · Docker · Swagger/OpenAPI  
**Облако:** TiDB Cloud (БД) · Cloudinary (медиа) · Render (деплой из Dockerfile)

## Ссылки

| Что | Ссылка |
| --- | --- |
| Публичный API | _вставить после деплоя, напр. https://techstore-api.onrender.com_ |
| Swagger (интерактивная документация) | _<адрес API>/api/docs_ |
| Фронтенд | _вставить_ |

## Быстрый старт (локально, Docker)

Нужен только Docker Desktop.

```bash
cd techstore-backend
cp .env.example .env          # Windows PowerShell: copy .env.example .env
docker compose up --build
```

Поднимутся три сервиса: `app` (API, порт 3000), `db` (MySQL 8), `memcached`. Данные MySQL хранятся в именованном volume `mysql_data` и переживают перезапуск. При первом старте таблицы создаются автоматически, а БД наполняется товарами, промокодом `SAVE10` и администратором.

- API: http://localhost:3000/api/products
- Swagger: http://localhost:3000/api/docs
- Админ по умолчанию: `admin@techstore.local` / `Admin12345` (меняется в `.env`)

Остановить: `docker compose down` (данные сохранятся) · стереть и данные: `docker compose down -v`.

### Фронтенд

Открой `index.html` через любой статический сервер (например, расширение Live Server в VS Code, порт 5500 — он уже разрешён в `CORS_ORIGINS`). По умолчанию фронтенд ходит на `http://localhost:3000`. Чтобы указать задеплоенный API, выполни в консоли браузера:

```js
localStorage.setItem('apiUrl', 'https://<твой-api>.onrender.com')
```

### Запуск без Docker

```bash
cd techstore-backend
npm install
# в .env укажи DATABASE_URL (локальный MySQL или TiDB Cloud) и MEMCACHED_SERVERS (или оставь пустым — кэш отключится)
npx prisma db push
npm run db:seed
npm run dev
```

## Переменные окружения

Полный список с примерами — в [`techstore-backend/.env.example`](./techstore-backend/.env.example).

| Переменная | Назначение |
| --- | --- |
| `PORT` | Порт API (Render задаёт сам) |
| `CORS_ORIGINS` | Адреса фронтенда через запятую, `*` — всем |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Секрет и срок жизни токена |
| `DATABASE_URL` | Строка подключения MySQL/TiDB (в compose собирается из `MYSQL_*`) |
| `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Контейнер MySQL |
| `MEMCACHED_SERVERS` | `host:port[,host:port]`; пусто — кэш выключен |
| `CACHE_TTL_SECONDS` | TTL кэша каталога (по умолчанию 90) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` / `CLOUDINARY_FOLDER` | Загрузка изображений |
| `SEED_ON_START` | `true` — наполнять БД при старте контейнера |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Учётка администратора для сида |

## API

| Метод | Путь | Доступ |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | все |
| GET | `/api/auth/me` | авторизован |
| GET | `/api/products` (`page, limit, search, category, min_price, max_price, min_rating, sort_by, order`) | все |
| GET | `/api/products/:id` | все |
| POST / PATCH / DELETE | `/api/products[/:id]` | **admin** |
| GET | `/api/cart` | авторизован |
| POST | `/api/cart/items` | авторизован |
| PATCH / DELETE | `/api/cart/items/:id` | авторизован |
| POST | `/api/cart/apply-promo` (`SAVE10` → −10%) | авторизован |
| POST | `/api/uploads/images` (multipart, → Cloudinary) | **admin** |

Поиск, фильтры, сортировка и пагинация выполняются SQL-запросом в БД. Ответы каталога кэшируются в Memcached по ключу от набора query-параметров (заголовок `X-Cache: HIT/MISS`); любое создание, изменение или удаление товара сбрасывает кэш каталога. Удаление товара — soft-delete.

## Деплой

1. **БД:** создать кластер в [TiDB Cloud](https://tidbcloud.com) (Serverless), создать базу `techstore`, скопировать строку подключения, добавить `?sslaccept=strict`.
2. **Медиа:** аккаунт [Cloudinary](https://cloudinary.com) → ключи в переменные окружения.
3. **Memcached:** на Render его нет — используй облачный сервис Memcached (например, MemCachier / Upstash-совместимый) и задай `MEMCACHED_SERVERS`. Если оставить пустым, API работает без кэша.
4. **Бэкенд:** Render → New Web Service → репозиторий → Runtime **Docker**, Root Directory `techstore-backend`, затем переменные окружения из таблицы выше (`SEED_ON_START=true` при первом деплое). Таблицы создаются при старте контейнера.
5. В `CORS_ORIGINS` укажи адрес задеплоенного фронтенда.

## Git Flow

`main` — стабильная ветка, `develop` — интеграция, фичи — `feature/*`. Коммиты по Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
