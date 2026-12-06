let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];

async function fetchProducts() {
    try {
        products = await apiGetAllProducts();
        renderDeals();
    } catch (error) {
        console.error("Ошибка загрузки:", error);
        document.getElementById('dealsGrid').innerHTML = '<p style="color:red;">Ошибка сервера.</p>';
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) badge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id, name: product.name, price: product.price * 0.8, // Цена со скидкой 20%
            quantity: 1, image: product.image, category: product.category
        });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    
    const btn = event?.target;
    if (btn && btn.classList.contains('add-to-cart-btn')) {
        const original = btn.textContent;
        btn.textContent = 'Added!';
        setTimeout(() => { btn.textContent = original; }, 1000);
    }
}

function renderStars(rating) {
    const full = Math.floor(rating);
    let stars = '';
    for (let i = 0; i < 5; i++) stars += i < full ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    return stars;
}

function renderDeals() {
    const grid = document.getElementById('dealsGrid');
    grid.innerHTML = products.map(p => `
        <div class="deal-card" onclick="location.href='product.html?id=${p.id}'">
            <div class="deal-badge">Save 20%</div>
            <img src="${p.image}" class="deal-image">
            <div class="deal-info">
                <h3>${p.name}</h3>
                <div class="product-category">${p.category}</div>
                <div class="rating">
                    <div class="stars">${renderStars(p.rating)}</div>
                    <span class="review-count">(${p.reviewCount})</span>
                </div>
                <div class="price-container">
                    <span class="original-price">$${p.price.toFixed(2)}</span>
                    <span class="deal-price">$${(p.price * 0.8).toFixed(2)}</span>
                </div>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function startCountdown() {
    const end = new Date(); end.setDate(end.getDate() + 2); end.setHours(23, 59, 59, 999);
    function update() {
        const diff = end - new Date();
        if (diff <= 0) return;
        document.getElementById('days').textContent = Math.floor(diff / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
        document.getElementById('hours').textContent = Math.floor((diff % (86400000)) / 3600000).toString().padStart(2, '0');
        document.getElementById('minutes').textContent = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        document.getElementById('seconds').textContent = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
    }
    update(); setInterval(update, 1000);
}

if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('.deal-card').forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
            card.style.display = title.includes(term) ? 'block' : 'none';
        });
    });
}

window.addToCart = addToCart;

fetchProducts(); // Запускаем загрузку с сервера
startCountdown();
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});