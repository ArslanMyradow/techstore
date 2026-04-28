let cart = JSON.parse(localStorage.getItem('cart')) || [];
let appliedPromo = null;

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
    renderCart();
}

function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveCart();
    }
}

function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
}

function applyPromo() {
    const input = document.getElementById('promoInput');
    const code = input?.value.trim().toUpperCase() || '';
    const msg = document.getElementById('promoMessage');
    
    if (!code) {
        msg.innerHTML = '<span style="color:#ff4444;">Please enter a promo code</span>';
        return;
    }
    
    if (code === 'SAVE10') {
        appliedPromo = 'SAVE10';
        msg.innerHTML = '<span style="color:#00a86b;">Promo code applied! 10% discount</span>';
        renderCart();
    } else {
        msg.innerHTML = '<span style="color:#ff4444;">Invalid promo code</span>';
        appliedPromo = null;
        renderCart();
    }
}

function renderCart() {
    const container = document.getElementById('cartContent');
    
    if (!cart.length) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h2>Your Cart is Empty</h2>
                <p>Add some amazing products to get started!</p>
                <a href="index.html" class="continue-shopping">Continue Shopping</a>
            </div>
        `;
        return;
    }
    
    let subtotal = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
    let discount = appliedPromo === 'SAVE10' ? subtotal * 0.1 : 0;
    const tax = (subtotal - discount) * 0.1;
    const total = subtotal - discount + tax;
    
    const html = `
        <div class="cart-layout">
            <div class="cart-items">
                ${cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" class="cart-item-image">
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <div class="cart-item-category">${item.category}</div>
                        </div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-quantity">
                            <button onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeItem(${item.id})"><i class="fas fa-trash-alt"></i></button>
                    </div>
                `).join('')}
            </div>
            <div class="cart-summary">
                <h3>Order Summary</h3>
                <div class="summary-row"><span>Subtotal:</span><span>$${subtotal.toFixed(2)}</span></div>
                <div class="summary-row"><span>Tax (EST):</span><span>$${tax.toFixed(2)}</span></div>
                ${discount > 0 ? `<div class="summary-row" style="color:#00a86b;"><span>Discount:</span><span>-$${discount.toFixed(2)}</span></div>` : ''}
                <div class="summary-row total"><span>Total:</span><span>$${total.toFixed(2)}</span></div>
                <div class="promo-section">
                    <input type="text" id="promoInput" placeholder="Promo Code: SAVE10">
                    <button onclick="applyPromo()">Apply</button>
                    <div id="promoMessage" style="margin-top:10px; font-size:0.9rem;"></div>
                </div>
                <button class="checkout-btn" onclick="checkout()">Proceed to Checkout</button>
                <div class="shipping-info-summary">
                    <strong>Shipping Information</strong><br>
                    Delivery Address: 123 Tech Street, San Francisco, CA 94105<br>
                    Estimated Delivery: 2-5 business days<br>
                    <span style="color:#00a86b;">✓ Free shipping on orders over $50</span>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function checkout() {
    alert('Thank you for your purchase! This is a demo checkout.');
    cart = [];
    saveCart();
}

window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
window.applyPromo = applyPromo;
window.checkout = checkout;

renderCart();
updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    renderCart();
    updateCartBadge();
});