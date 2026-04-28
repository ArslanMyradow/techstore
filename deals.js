let cart = JSON.parse(localStorage.getItem('cart')) || [];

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
            id: product.id,
            name: product.name,
            price: product.price * 0.8,
            quantity: 1,
            image: product.image,
            category: product.category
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
    const end = new Date();
    end.setDate(end.getDate() + 2);
    end.setHours(23, 59, 59, 999);
    
    function update() {
        const now = new Date();
        const diff = end - now;
        if (diff <= 0) return;
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (86400000)) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        
        document.getElementById('days').textContent = days.toString().padStart(2, '0');
        document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
        document.getElementById('minutes').textContent = mins.toString().padStart(2, '0');
        document.getElementById('seconds').textContent = secs.toString().padStart(2, '0');
    }
    
    update();
    setInterval(update, 1000);
}

// Search
if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.deal-card');
        cards.forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
            card.style.display = title.includes(term) ? 'block' : 'none';
        });
    });
}

window.addToCart = addToCart;

renderDeals();
startCountdown();
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});