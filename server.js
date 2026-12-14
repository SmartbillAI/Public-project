const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let products = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 99.99, description: "High-quality noise cancelling headphones." },
    { id: 2, name: "Smart Watch", category: "electronics", price: 149.99, description: "Track your fitness and stay connected." },
    { id: 3, name: "Ergonomic Office Chair", category: "furniture", price: 229.99, description: "All-day comfort for your workspace." },
    { id: 4, name: "Mechanical Keyboard", category: "electronics", price: 79.99, description: "Tactile switches and RGB backlighting." },
    { id: 5, name: "Standing Desk", category: "furniture", price: 299.99, description: "Adjustable height electric standing desk." }
];

let cart = [];

let orders = {
    "ORD-1001": { status: "Shipped 🚚", eta: "2 days", items: "Wireless Headphones" },
    "ORD-1002": { status: "Processing 📦", eta: "4 days", items: "Smart Watch, Keyboard" },
    "ORD-1003": { status: "Delivered ✅", eta: "Completed", items: "Ergonomic Office Chair" }
};

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Get all products or filter by category/search
app.get('/api/products', (req, res) => {
    const { category, search } = req.query;
    let result = products;

    if (category && category !== 'all') {
        result = result.filter(p => p.category === category);
    }

    if (search) {
        const query = search.toLowerCase();
        result = result.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.description.toLowerCase().includes(query)
        );
    }

    res.json(result);
});

// Get single product by ID
app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
});

// Get cart items
app.get('/api/cart', (req, res) => {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ items: cart, totalCount, totalPrice });
});

// Add item to cart
app.post('/api/cart', (req, res) => {
    const { productId, quantity = 1 } = req.body;
    const product = products.find(p => p.id === parseInt(productId));

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    const cartItem = cart.find(item => item.id === product.id);
    if (cartItem) {
        cartItem.quantity += parseInt(quantity);
    } else {
        cart.push({ ...product, quantity: parseInt(quantity) });
    }

    res.json({ success: true, cart });
});

// Remove item from cart
app.delete('/api/cart/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    cart = cart.filter(item => item.id !== productId);
    res.json({ success: true, cart });
});

// Clear cart
app.delete('/api/cart', (req, res) => {
    cart = [];
    res.json({ success: true, cart });
});

// Get order status
app.get('/api/orders/:id', (req, res) => {
    const orderId = req.params.id.toUpperCase();
    const order = orders[orderId];
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ orderId, ...order });
});

// Create checkout order
app.post('/api/checkout', (req, res) => {
    if (cart.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
    }

    const newOrderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const itemsSummary = cart.map(i => `${i.name} (x${i.quantity})`).join(', ');
    
    orders[newOrderId] = {
        status: "Processing 📦",
        eta: "3 days",
        items: itemsSummary
    };

    cart = [];
    res.json({ success: true, orderId: newOrderId, message: 'Order created successfully' });
});

app.listen(PORT, () => {
    console.log(`ShopEase backend API server running on port ${PORT}`);
});
