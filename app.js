const products = [
    { id: 1, name: "Wireless Headphones", price: 99.99, description: "High-quality noise cancelling headphones." },
    { id: 2, name: "Smart Watch", price: 149.99, description: "Track your fitness and stay connected." },
    { id: 3, name: "Ergonomic Office Chair", price: 229.99, description: "All-day comfort for your workspace." },
    { id: 4, name: "Mechanical Keyboard", price: 79.99, description: "Tactile switches and RGB backlighting." }
];

let cart = [];

function renderProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
            </div>
            <div>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateCart() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const totalAmount = document.getElementById('cart-total-amount');

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalCount;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                </div>
                <button class="btn" style="background: #dc3545;" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
    }

    totalAmount.textContent = totalPrice.toFixed(2);
}

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    alert('Thank you for your order! Checkout simulated successfully.');
    cart = [];
    updateCart();
});

// Initial render
renderProducts();
