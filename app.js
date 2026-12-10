const products = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 99.99, description: "High-quality noise cancelling headphones." },
    { id: 2, name: "Smart Watch", category: "electronics", price: 149.99, description: "Track your fitness and stay connected." },
    { id: 3, name: "Ergonomic Office Chair", category: "furniture", price: 229.99, description: "All-day comfort for your workspace." },
    { id: 4, name: "Mechanical Keyboard", category: "electronics", price: 79.99, description: "Tactile switches and RGB backlighting." },
    { id: 5, name: "Standing Desk", category: "furniture", price: 299.99, description: "Adjustable height electric standing desk." }
];

let cart = [];

const orders = {
    "ORD-1001": { status: "Shipped 🚚", eta: "2 days", items: "Wireless Headphones" },
    "ORD-1002": { status: "Processing 📦", eta: "4 days", items: "Smart Watch, Keyboard" },
    "ORD-1003": { status: "Delivered ✅", eta: "Completed", items: "Ergonomic Office Chair" }
};

function renderProducts(filteredProducts = products) {
    const grid = document.getElementById('product-grid');
    if (filteredProducts.length === 0) {
        grid.innerHTML = '<p>No products found.</p>';
        return;
    }
    grid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <div>
                <h3>${product.name}</h3>
                <span class="badge">${product.category}</span>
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
                <button class="btn remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
    }

    totalAmount.textContent = totalPrice.toFixed(2);
}

// Search and Filter functionality
document.getElementById('search-input').addEventListener('input', (e) => {
    filterProducts();
});

document.getElementById('category-filter').addEventListener('change', (e) => {
    filterProducts();
});

function filterProducts() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const category = document.getElementById('category-filter').value;

    const filtered = products.filter(p => {
        const matchesQuery = p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query);
        const matchesCategory = category === 'all' || p.category === category;
        return matchesQuery && matchesCategory;
    });

    renderProducts(filtered);
}

// Dark Mode Toggle Logic
const darkModeToggle = document.getElementById('dark-mode-toggle');
darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        darkModeToggle.textContent = '☀️ Light';
    } else {
        darkModeToggle.textContent = '🌙 Dark';
    }
});

// AI Customer Support Chatbot Logic
const chatBox = document.getElementById('chat-box');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${sender}`;
    msgDiv.innerHTML = `<strong>${sender === 'ai' ? 'ShopEase AI' : 'You'}:</strong> ${text}`;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function handleAIResponse(userText) {
    const query = userText.toLowerCase();
    let reply = "I'm here to help! For specific inquiries, you can check our shipping, return policy, or track your order.";

    if (query.includes('shipping') || query.includes('delivery')) {
        reply = "We offer standard shipping (3-5 business days) and express shipping (1-2 business days). Free shipping on orders over $50!";
    } else if (query.includes('return') || query.includes('refund')) {
        reply = "We have a 30-day hassle-free return policy. Items must be in original condition.";
    } else if (query.includes('hello') || query.includes('hi')) {
        reply = "Hello there! How can I assist you with your shopping today?";
    } else if (query.includes('payment') || query.includes('pay')) {
        reply = "We accept all major credit cards, PayPal, and Apple Pay securely.";
    } else if (query.includes('discount') || query.includes('coupon')) {
        reply = "Use code 'WELCOME10' at checkout for 10% off your first order!";
    }

    setTimeout(() => {
        appendMessage('ai', reply);
    }, 500);
}

chatSendBtn.addEventListener('click', () => {
    const text = chatInput.value.trim();
    if (!text) return;
    appendMessage('user', text);
    chatInput.value = '';
    handleAIResponse(text);
});

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        chatSendBtn.click();
    }
});

// Order Tracker Logic
document.getElementById('track-btn').addEventListener('click', () => {
    const orderId = document.getElementById('order-id-input').value.trim().toUpperCase();
    const resultDiv = document.getElementById('order-result');

    if (!orderId) {
        resultDiv.innerHTML = '<p style="color: red;">Please enter a valid Order ID.</p>';
        return;
    }

    const order = orders[orderId];
    if (order) {
        resultDiv.innerHTML = `
            <div class="order-details-card">
                <p><strong>Order ID:</strong> ${orderId}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <p><strong>Estimated Delivery:</strong> ${order.eta}</p>
                <p><strong>Items:</strong> ${order.items}</p>
            </div>
        `;
    } else {
        resultDiv.innerHTML = `<p style="color: red;">Order ${orderId} not found. Try ORD-1001, ORD-1002, or ORD-1003.</p>`;
    }
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    const newOrderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    orders[newOrderId] = { status: "Processing 📦", eta: "3 days", items: cart.map(i => i.name).join(', ') };
    alert(`Thank you for your order! Your Order ID is ${newOrderId}. You can track it in the Support section.`);
    cart = [];
    updateCart();
});

// Initial render
renderProducts();
