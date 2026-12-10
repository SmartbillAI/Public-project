const products = [
    { id: 1, name: "Wireless Headphones", price: 99.99, category: "Electronics", description: "High-quality noise cancelling headphones." },
    { id: 2, name: "Smart Watch", price: 149.99, category: "Electronics", description: "Track your fitness and stay connected." },
    { id: 3, name: "Ergonomic Office Chair", price: 229.99, category: "Office", description: "All-day comfort for your workspace." },
    { id: 4, name: "Mechanical Keyboard", price: 79.99, category: "Accessories", description: "Tactile switches and RGB backlighting." },
    { id: 5, name: "USB-C Hub", price: 49.99, category: "Accessories", description: "Expand your connectivity with 7-in-1 ports." },
    { id: 6, name: "Standing Desk", price: 349.99, category: "Office", description: "Electric height adjustable standing desk." }
];

let cart = JSON.parse(localStorage.getItem('shopease_cart')) || [];
let currentCategory = 'all';
let searchQuery = '';

function renderProducts() {
    const grid = document.getElementById('product-grid');
    
    const filtered = products.filter(p => {
        const matchesCategory = currentCategory === 'all' || p.category === currentCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<p class="no-products">No products found matching your criteria.</p>';
        return;
    }

    grid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div>
                <span class="product-category">${product.category}</span>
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

    saveCart();
    updateCart();
}

function changeQuantity(productId, delta) {
    const cartItem = cart.find(item => item.id === productId);
    if (!cartItem) return;

    cartItem.quantity += delta;
    if (cartItem.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    updateCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCart();
}

function saveCart() {
    localStorage.setItem('shopease_cart', JSON.stringify(cart));
}

function updateCart() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const totalAmount = document.getElementById('cart-total-amount');
    const totalContainer = document.getElementById('cart-total-container');

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalCount;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty.</p>';
        totalContainer.style.display = 'none';
    } else {
        totalContainer.style.display = 'flex';
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} each</p>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>
                    <span class="item-subtotal">$${(item.price * item.quantity).toFixed(2)}</span>
                    <button class="btn remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `).join('');
    }

    totalAmount.textContent = totalPrice.toFixed(2);
}

// Event Listeners
document.getElementById('search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
});

document.getElementById('category-filters').addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.dataset.category;
        renderProducts();
    }
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    alert('Thank you for your order! Your purchase was successful.');
    cart = [];
    saveCart();
    updateCart();
});

// Initial render
renderProducts();
updateCart();
