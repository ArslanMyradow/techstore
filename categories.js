let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = []; // Данные будут загружаться с сервера

async function fetchProducts() {
    try {
        products = await apiGetAllProducts();
        renderCategories(); // Рисуем категории, когда данные пришли
    } catch (error) {
        console.error("Ошибка загрузки:", error);
        document.getElementById('categoriesGrid').innerHTML = '<p style="color:red;">Ошибка сервера.</p>';
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = total;
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id, name: product.name, price: product.price,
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
    for (let i = 0; i < 5; i++) {
        stars += i < full ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    }
    return stars;
}

function renderCategories() {
    const categories = {};
    products.forEach(p => {
        if (!categories[p.category]) categories[p.category] = [];
        categories[p.category].push(p);
    });
    
    const icons = {
        'AUDIO': 'fas fa-headphones', 'COMPUTERS': 'fas fa-laptop',
        'WEARABLES': 'fas fa-clock', 'PHOTOGRAPHY': 'fas fa-camera', 'TABLETS': 'fas fa-tablet-alt'
    };
    const desc = {
        'AUDIO': 'Premium sound equipment', 'COMPUTERS': 'High-performance computing',
        'WEARABLES': 'Smart fitness & health', 'PHOTOGRAPHY': 'Capture every moment', 'TABLETS': 'Portable productivity'
    };
    
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = Object.keys(categories).map(cat => `
        <div class="category-card" onclick="showCategory('${cat}')">
            <div class="category-icon"><i class="${icons[cat] || 'fas fa-box'}"></i></div>
            <h3>${cat}</h3>
            <p>${desc[cat] || 'Quality products'}</p>
            <div class="category-stats"><span class="product-count">${categories[cat].length} products</span></div>
            <button class="view-category-btn">Browse Collection →</button>
        </div>
    `).join('');
}

function showCategory(category) {
    const catProducts = products.filter(p => p.category === category);
    const section = document.getElementById('featuredSection');
    const title = document.getElementById('categoryTitle');
    const grid = document.getElementById('categoryProductsGrid');
    
    title.textContent = `${category} (${catProducts.length} products)`;
    grid.innerHTML = catProducts.map(p => `
        <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
            <img src="${p.image}" class="product-image">
            <div class="product-info">
                <div class="product-category">${p.category}</div>
                <h3 class="product-title">${p.name}</h3>
                <div class="rating">
                    <div class="stars">${renderStars(p.rating)}</div>
                    <span class="review-count">(${p.reviewCount})</span>
                </div>
                <div class="product-price">$${p.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    section.style.display = 'block';
    section.scrollIntoView({ behavior: 'smooth' });
}

if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('.category-card').forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
            card.style.display = title.includes(term) ? 'block' : 'none';
        });
    });
}

window.addToCart = addToCart;
window.showCategory = showCategory;

fetchProducts(); // Запускаем загрузку с сервера
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});