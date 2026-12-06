let cart = JSON.parse(localStorage.getItem('cart')) || [];
// Теперь массив пустой. Он заполнится данными с нашего Express-сервера!
let products = []; 

// 1. Загружаем товары с бэкенда
async function fetchProducts() {
    try {
        products = await apiGetAllProducts(); // Получаем товары с сервера (GET /api/products)
        renderProducts(); // Отрисовываем их, когда данные пришли
    } catch (error) {
        console.error("Ошибка загрузки товаров:", error);
        const grid = document.getElementById('productsGrid');
        if (grid) {
            grid.innerHTML = '<p style="color:red; text-align:center;">Ошибка сервера. Убедитесь, что backend (node server.js) запущен.</p>';
        }
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = total;
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    window.dispatchEvent(new Event('cartUpdated'));
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image,
            category: product.category
        });
    }
    saveCart();
    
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

function getFilteredProducts() {
    let filtered = [...products];
    
    // Rating filter
    const ratingCheckboxes = document.querySelectorAll('.rating-filters input:checked');
    if (ratingCheckboxes.length > 0) {
        const selectedRatings = Array.from(ratingCheckboxes).map(cb => parseInt(cb.value));
        const minRating = Math.max(...selectedRatings);
        filtered = filtered.filter(p => p.rating >= minRating);
    }
    
    // Price filter
    const priceSlider = document.getElementById('priceSlider');
    let maxPrice = 3000;
    if (priceSlider) {
        maxPrice = parseInt(priceSlider.value);
    }
    filtered = filtered.filter(p => p.price <= maxPrice);
    
    return filtered;
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    let filtered = getFilteredProducts();
    const sort = document.getElementById('sortSelect')?.value || 'default';
    
    // Sort products
    if (sort === 'name-asc') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'name-desc') filtered.sort((a, b) => b.name.localeCompare(a.name));
    else if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sort === 'rating-desc') filtered.sort((a, b) => b.rating - a.rating);
    
    const countEl = document.getElementById('productsCount');
    if (countEl) {
        countEl.textContent = `${filtered.length} products found`;
    }
    
    if (filtered.length === 0) {
        grid.innerHTML = '<p class="no-products">No products found matching your filters.</p>';
        return;
    }
    
    grid.innerHTML = filtered.map(product => `
        <div class="product-card" onclick="location.href='product.html?id=${product.id}'">
            <img src="${product.image}" class="product-image" alt="${product.name}">
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.name}</h3>
                <div class="rating">
                    <div class="stars">${renderStars(product.rating)}</div>
                    <span class="review-count">(${product.reviewCount})</span>
                </div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function setupFilters() {
    const ratingCheckboxes = document.querySelectorAll('.rating-filters input');
    ratingCheckboxes.forEach(cb => {
        cb.addEventListener('change', renderProducts);
    });
    
    const priceSlider = document.getElementById('priceSlider');
    if (priceSlider) {
        priceSlider.addEventListener('input', function() {
            const value = this.value;
            const priceValues = document.querySelectorAll('.price-values span');
            if (priceValues[1]) {
                priceValues[1].textContent = `$${value}`;
            }
            renderProducts();
        });
    }
    
    const clearBtn = document.getElementById('clearFilters');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            ratingCheckboxes.forEach(cb => cb.checked = false);
            if (priceSlider) {
                priceSlider.value = 3000;
                const priceValues = document.querySelectorAll('.price-values span');
                if (priceValues[1]) {
                    priceValues[1].textContent = '$3000';
                }
            }
            renderProducts();
        });
    }
}

// Search
if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.product-card');
        cards.forEach(card => {
            const title = card.querySelector('.product-title')?.textContent.toLowerCase() || '';
            const category = card.querySelector('.product-category')?.textContent.toLowerCase() || '';
            card.style.display = title.includes(term) || category.includes(term) ? 'block' : 'none';
        });
    });
}

// Sort
if (document.getElementById('sortSelect')) {
    document.getElementById('sortSelect').addEventListener('change', renderProducts);
}

// Newsletter
document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input')?.value;
        if (email) {
            alert(`Thanks for subscribing! We'll send updates to ${email}`);
            this.reset();
        }
    });
});

// Initialize
setupFilters();
fetchProducts(); // <-- ВАЖНО: Вызываем загрузку с сервера вместо renderProducts()
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});