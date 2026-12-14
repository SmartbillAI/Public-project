const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const products = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 99.99, description: "High-quality noise cancelling headphones." },
    { id: 2, name: "Smart Watch", category: "electronics", price: 149.99, description: "Track your fitness and stay connected." },
    { id: 3, name: "Ergonomic Office Chair", category: "furniture", price: 229.99, description: "All-day comfort for your workspace." },
    { id: 4, name: "Mechanical Keyboard", category: "electronics", price: 79.99, description: "Tactile switches and RGB backlighting." },
    { id: 5, name: "Standing Desk", category: "furniture", price: 299.99, description: "Adjustable height electric standing desk." }
];

const orders = {
    "ORD-1001": { status: "Shipped 🚚", eta: "2 days", items: "Wireless Headphones" },
    "ORD-1002": { status: "Processing 📦", eta: "4 days", items: "Smart Watch, Keyboard" },
    "ORD-1003": { status: "Delivered ✅", eta: "Completed", items: "Ergonomic Office Chair" }
};

// API Routes
app.get('/api/products', (req, res) => {
    res.json(products);
});

app.get('/api/orders/:id', (req, res) => {
    const orderId = req.params.id.toUpperCase();
    const order = orders[orderId];
    if (order) {
        res.json({ success: true, orderId, order });
    } else {
        res.status(404).json({ success: false, message: 'Order not found' });
    }
});

app.post('/api/orders', (req, res) => {
    const { items } = req.body;
    if (!items || !items.length) {
        return res.status(400).json({ success: false, message: 'Cart is empty' });
    }
    const newOrderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    orders[newOrderId] = { status: "Processing 📦", eta: "3 days", items: items.map(i => i.name).join(', ') };
    res.json({ success: true, orderId: newOrderId, order: orders[newOrderId] });
});

app.listen(PORT, () => {
    console.log(`ShopEase backend server running on port ${PORT}`);
});
