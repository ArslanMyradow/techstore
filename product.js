let cart = JSON.parse(localStorage.getItem('cart')) || [];
let quantity = 1;

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = total;
    }
}

function addToCart(productId, qty = quantity) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: qty,
            image: product.image,
            category: product.category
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
    for (let i = 0; i < 5; i++) {
        stars += i < full ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    }
    return stars;
}

function getProductId() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id'));
}

function renderProduct() {
    const id = getProductId();
    const product = products.find(p => p.id === id);
    if (!product) {
        document.getElementById('productDetail').innerHTML = '<p>Product not found</p>';
        return;
    }
    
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
                    ${Object.entries(product.specs).map(([k, v]) => `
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
                
                <!-- ACCORDION COMPONENT -->
                <div class="accordion-container">
                    <div class="accordion-item">
                        <button class="accordion-header" id="accordionBtn1">
                            <span>📦 Product Features</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="accordion-content" id="accordionContent1">
                            <p>${product.extendedDesc}</p>
                            <ul style="margin-top: 10px; padding-left: 20px;">
                                <li>✓ 1 year warranty</li>
                                <li>✓ Free returns within 30 days</li>
                                <li>✓ 24/7 customer support</li>
                            </ul>
                        </div>
                    </div>
                    
                    <div class="accordion-item">
                        <button class="accordion-header" id="accordionBtn2">
                            <span>📋 Shipping & Returns</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="accordion-content" id="accordionContent2">
                            <p><strong>Shipping:</strong> Free standard shipping on all orders over $50. Express shipping available at checkout.</p>
                            <p><strong>Returns:</strong> Not satisfied? Return within 30 days for a full refund. No questions asked.</p>
                            <p><strong>Warranty:</strong> All products come with manufacturer's warranty.</p>
                        </div>
                    </div>
                    
                    <div class="accordion-item">
                        <button class="accordion-header" id="accordionBtn3">
                            <span>❓ Frequently Asked Questions</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="accordion-content" id="accordionContent3">
                            <p><strong>Q: Is this product authentic?</strong></p>
                            <p>A: Yes, all our products are 100% authentic with manufacturer warranty.</p>
                            <p><strong>Q: How long does shipping take?</strong></p>
                            <p>A: Standard shipping takes 3-5 business days.</p>
                            <p><strong>Q: Can I track my order?</strong></p>
                            <p>A: Yes, tracking information is provided via email after purchase.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('productDetail').innerHTML = html;
    
    // Thumbnails
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.addEventListener('click', () => {
            document.getElementById('mainImage').src = thumb.src;
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });
    
    // Setup accordions
    setupAccordion('accordionBtn1', 'accordionContent1');
    setupAccordion('accordionBtn2', 'accordionContent2');
    setupAccordion('accordionBtn3', 'accordionContent3');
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

function renderRelated() {
    const id = getProductId();
    const current = products.find(p => p.id === id);
    const related = products.filter(p => p.category === current?.category && p.id !== id).slice(0, 4);
    const container = document.getElementById('relatedProducts');
    if (container && related.length) {
        container.innerHTML = related.map(p => `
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
                </div>
            </div>
        `).join('');
    }
}

function incrementQty() {
    quantity++;
    document.getElementById('qtyDisplay').textContent = quantity;
}

function decrementQty() {
    if (quantity > 1) {
        quantity--;
        document.getElementById('qtyDisplay').textContent = quantity;
    }
}

window.addToCart = addToCart;
window.incrementQty = incrementQty;
window.decrementQty = decrementQty;

renderProduct();
renderRelated();
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});