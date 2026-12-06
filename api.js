// Общий клиент API. Адрес бэкенда можно переопределить без правки кода:
//   localStorage.setItem('apiUrl', 'https://techstore-api.onrender.com')
const API_URL = (localStorage.getItem('apiUrl') || 'http://localhost:3000').replace(/\/$/, '');

// Формат API (snake_case, title, images[]) -> формат, который ожидает вёрстка
function normalizeProduct(p) {
    return {
        id: p.id,
        name: p.title,
        category: p.category,
        price: p.price,
        rating: p.rating,
        reviewCount: p.review_count,
        image: p.images[0],
        images: p.images,
        description: p.short_description || p.description,
        extendedDesc: p.description,
        specs: p.specs || {},
        stock: p.stock_quantity
    };
}

// GET /api/products -> { items, meta }. params: page, limit, search, category, min_price, max_price, min_rating, sort_by, order
async function apiGetProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${API_URL}/api/products${qs ? '?' + qs : ''}`);
    if (!res.ok) throw new Error('API error ' + res.status);
    const data = await res.json();
    return { items: data.items.map(normalizeProduct), meta: data.meta };
}

// Все товары каталога одним запросом (лимит API — 100)
async function apiGetAllProducts() {
    return (await apiGetProducts({ limit: 100 })).items;
}

async function apiGetProduct(id) {
    const res = await fetch(`${API_URL}/api/products/${id}`);
    if (!res.ok) throw new Error('Товар не найден');
    return normalizeProduct(await res.json());
}
