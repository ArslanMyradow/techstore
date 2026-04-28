let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = total;
    }
}

// Search
if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        if (term.length > 0) {
            window.location.href = `index.html?search=${encodeURIComponent(term)}`;
        }
    });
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

updateCartBadge();

window.addEventListener('cartUpdated', () => {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();
});