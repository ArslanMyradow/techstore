const crypto = require('crypto');
const memjs = require('memjs');
const config = require('../config');

/**
 * Кэш на Memcached.
 * У Memcached нет удаления по маске, поэтому используется "версия каталога":
 *   ключ = products:v<версия>:<sha1 от query-строки>
 * Инвалидация = увеличение версии (INCR) -> все старые страницы каталога
 * становятся недостижимыми и сами истекают по TTL.
 * Любая ошибка кэша НЕ ломает запрос — просто идём в БД.
 */
const client = config.cache.servers ? memjs.Client.create(config.cache.servers) : null;

const VERSION_KEY = 'catalog:version';

async function getVersion() {
  if (!client) return 1;
  try {
    const { value } = await client.get(VERSION_KEY);
    if (value) return Number(value.toString()) || 1;
    await client.add(VERSION_KEY, '1', {}).catch(() => {});
    return 1;
  } catch (e) {
    console.warn('[cache] getVersion failed:', e.message);
    return 1;
  }
}

async function buildKey(prefix, queryObject) {
  const version = await getVersion();
  // сортируем параметры -> одинаковый набор = одинаковый ключ, независимо от порядка
  const normalized = Object.keys(queryObject)
    .sort()
    .map((k) => `${k}=${queryObject[k]}`)
    .join('&');
  const hash = crypto.createHash('sha1').update(normalized).digest('hex');
  return `${prefix}:v${version}:${hash}`;
}

async function get(key) {
  if (!client) return null;
  try {
    const { value } = await client.get(key);
    return value ? JSON.parse(value.toString()) : null;
  } catch (e) {
    console.warn('[cache] get failed:', e.message);
    return null;
  }
}

async function set(key, data, ttl = config.cache.ttl) {
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(data), { expires: ttl });
  } catch (e) {
    console.warn('[cache] set failed:', e.message);
  }
}

/** Сброс всего кэша каталога (списки и карточки товаров). */
async function invalidateCatalog() {
  if (!client) return;
  try {
    const res = await client.increment(VERSION_KEY, 1, { initial: 2 });
    if (!res.success) await client.set(VERSION_KEY, String(Date.now()), {});
  } catch (e) {
    console.warn('[cache] invalidate failed:', e.message);
  }
}

module.exports = { buildKey, get, set, invalidateCatalog };
