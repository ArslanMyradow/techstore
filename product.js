let cart = JSON.parse(localStorage.getItem('cart')) || [];
let quantity = 1;

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) badge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getProductId() {
    return parseInt(new URLSearchParams(window.location.search).get('id'));
}

// Загружаем один товар с сервера
async function fetchProduct() {
    const id = getProductId();
    if (!id) return;

    try {
        const product = await apiGetProduct(id);
        
        renderProduct(product);
        fetchRelated(id, product.category);
    } catch (error) {
        document.getElementById('productDetail').innerHTML = '<p>Товар не найден или ошибка сервера.</p>';
    }
}

// Загружаем все товары, чтобы найти похожие
async function fetchRelated(currentId, category) {
    try {
        // фильтр по категории выполняет сервер
        const { items } = await apiGetProducts({ category, limit: 5 });
        const related = items.filter(p => p.id !== currentId).slice(0, 4);
        renderRelated(related);
    } catch (error) {
        console.error("Ошибка загрузки похожих товаров:", error);
    }
}

function addToCart(productId, qty = quantity) {
    // В реальном проекте тут можно запрашивать товар заново, но для простоты достаем из DOM
    // Так как у нас теперь нет глобального массива products на этой странице
    const productName = document.querySelector('.product-info-detail h1').textContent;
    const productPrice = parseFloat(document.querySelector('.price-detail').textContent.replace('$', ''));
    const productImg = document.getElementById('mainImage').src;
    const productCat = document.querySelector('.product-category-badge').textContent;

    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({
            id: productId, name: productName, price: productPrice,
            quantity: qty, image: productImg, category: productCat
        });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    
    const btn = document.getElementById('addToCartBtn');
    if (btn) {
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

function renderProduct(product) {
    const html = `
        <div class="product-detail">
            <div class="product-gallery">
                <div class="main-image"><img id="mainImage" src="${product.images[0]}"></div>
                <div class="thumbnail-list">
                    ${product.images.map((img, i) => `
                        <img src="${img}" class="thumbnail ${i === 0 ? 'active' : ''}" data-index="${i}">
                    `).join('')}
                </div>
            </div>
            <div class="product-info-detail">
                <div class="product-category-badge">${product.category}</div>
                <h1>${product.name}</h1>
                <div class="product-rating">
                    <div class="stars">${renderStars(product.rating)}</div>
                    <span>Based on ${product.reviewCount} reviews</span>
                </div>
                <div class="price-detail">$${product.price.toFixed(2)}</div>
                <div class="shipping-info">✓ Free shipping</div>
                <div class="specs">
                    ${Object.entries(product.specs || {}).map(([k, v]) => `
                        <div class="spec-item"><strong>${k.replace(/([A-Z])/g, ' $1').trim()}:</strong><span>${v}</span></div>
                    `).join('')}
                </div>
                <p>${product.description}</p>
                <div class="quantity-selector">
                    <button onclick="decrementQty()">-</button>
                    <span id="qtyDisplay">1</span>
                    <button onclick="incrementQty()">+</button>
                </div>
                <button id="addToCartBtn" class="add-to-cart-detail" onclick="addToCart(${product.id})">Add to Cart</button>
                
                <div class="accordion-container">
                    <div class="accordion-item">
                        <button class="accordion-header" id="accordionBtn1">
                            <span>📦 Product Features</span><i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="accordion-content" id="accordionContent1">
                            <p>${product.extendedDesc || ''}</p>
                            <ul style="margin-top: 10px; padding-left: 20px;">
                                <li>✓ 1 year warranty</li>
                                <li>✓ Free returns within 30 days</li>
                                <li>✓ 24/7 customer support</li>
                            </ul>
                        </div>
                    </div>
                    <div class="accordion-item">
                        <button class="accordion-header" id="accordionBtn2">
                            <span>📋 Shipping & Returns</span><i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="accordion-content" id="accordionContent2">
                            <p><strong>Shipping:</strong> Free standard shipping on all orders over $50.</p>
                            <p><strong>Returns:</strong> Return within 30 days for a full refund.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('productDetail').innerHTML = html;
    
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.addEventListener('click', () => {
            document.getElementById('mainImage').src = thumb.src;
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });

    setupAccordion('accordionBtn1', 'accordionContent1');
    setupAccordion('accordionBtn2', 'accordionContent2');
}

function setupAccordion(btnId, contentId) {
    const btn = document.getElementById(btnId);
    const content = document.getElementById(contentId);
    if (btn && content) {
        btn.addEventListener('click', () => {
            content.classList.toggle('open');
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-chevron-down');
                icon.classList.toggle('fa-chevron-up');
            }
        });
    }
}

function renderRelated(related) {
    const container = document.getElementById('relatedProducts');
    if (container && related.length) {
        container.innerHTML = related.map(p => `
            <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
                <img src="${p.image}" class="product-image">
                <div class="product-info">
                    <div class="product-category">${p.category}</div>
                    <h3 class="product-title">${p.name}</h3>
                    <div class="rating"><div class="stars">${renderStars(p.rating)}</div></div>
                    <div class="product-price">$${p.price.toFixed(2)}</div>
                </div>
            </div>
        `).join('');
    }
}

function incrementQty() { quantity++; document.getElementById('qtyDisplay').textContent = quantity; }
function decrementQty() { if (quantity > 1) { quantity--; document.getElementById('qtyDisplay').textContent = quantity; } }

window.addToCart = addToCart;
window.incrementQty = incrementQty;
window.decrementQty = decrementQty;

fetchProduct(); // Запускаем загрузку с сервера
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});