const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Pastikan folder uploads/payments ada
const uploadDir = path.join(__dirname, "../../uploads/payments");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi penyimpanan Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || ".jpg";
        cb(null, `payment_${Date.now()}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/") || file.mimetype === "application/octet-stream") {
            cb(null, true);
        } else {
            cb(new Error("Hanya file gambar yang diperbolehkan (menerima: " + file.mimetype + ")"));
        }
    },
});

// ==================================================
// CREATE ORDER — satu order bisa banyak items
// items dikirim sebagai JSON string di field "items"
// Contoh: items = '[{"product_id":1,"product_name":"Kue A","quantity":2,"price":5000}]'
// ==================================================
const createOrder = (req, res) => {
    const {
        customer_name,
        phone,
        address,
        latitude,
        longitude,
        payment_method,
        total_price,
    } = req.body;

    const user_id = req.user ? req.user.id : null;
    const payment_proof = req.file ? `payments/${req.file.filename}` : null;

    // Parse items 
    let items = [];
    if (req.body.items) {
        try {
            items = JSON.parse(req.body.items);
        } catch (e) {
            return res.status(400).json({ success: false, message: "Format items tidak valid" });
        }
    }

    if (items.length === 0) {
        return res.status(400).json({ success: false, message: "Tidak ada item pesanan" });
    }

    // Hitung total price
    const calculatedTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const finalTotal = parseInt(total_price) || calculatedTotal;

    // Buat order dulu
    const orderSql = `
        INSERT INTO orders (user_id, customer_name, phone, address, latitude, longitude, total_price, payment_method, payment_proof)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(orderSql, [
        user_id,
        customer_name,
        phone,
        address,
        latitude,
        longitude,
        finalTotal,
        payment_method || null,
        payment_proof,
    ], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: err.message });
        }

        const orderId = result.insertId;

        // Insert semua items ke order_items
        const itemValues = items.map(item => [
            orderId,
            item.product_id,
            item.product_name || "",
            item.quantity,
            item.price,
            item.price * item.quantity,
        ]);

        const itemSql = `
            INSERT INTO order_items (order_id, product_id, product_name, quantity, price, subtotal)
            VALUES ?
        `;

        db.query(itemSql, [itemValues], (err2) => {
            if (err2) {
                return res.status(500).json({ success: false, message: err2.message });
            }

            res.status(201).json({
                success: true,
                message: "Pesanan berhasil dibuat",
                order_id: orderId,
            });
        });
    });
};

// ==================================================
// GET ORDERS — return orders grouped, tiap order punya items[]
// ==================================================
const getOrders = (req, res) => {
    const user_id = req.user ? req.user.id : null;

    // Ambil semua orders milik user
    const orderSql = `
        SELECT 
            orders.id,
            orders.customer_name,
            orders.phone,
            orders.address,
            orders.latitude,
            orders.longitude,
            orders.total_price,
            orders.payment_method,
            orders.payment_proof,
            orders.status,
            orders.created_at
        FROM orders
        WHERE orders.user_id = ?
        ORDER BY orders.created_at DESC
    `;

    db.query(orderSql, [user_id], (err, orders) => {
        if (err) {
            return res.status(500).json({ success: false, message: err.message });
        }

        if (orders.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const orderIds = orders.map(o => o.id);

        // Ambil semua items untuk orders tersebut
        const itemSql = `
            SELECT 
                oi.order_id,
                oi.id,
                oi.product_id,
                oi.product_name,
                oi.quantity,
                oi.price,
                oi.subtotal,
                p.image AS product_image
            FROM order_items oi
            LEFT JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id IN (?)
        `;

        db.query(itemSql, [orderIds], (err2, items) => {
            if (err2) {
                return res.status(500).json({ success: false, message: err2.message });
            }

            // Group items by order_id
            const itemsByOrder = {};
            items.forEach(item => {
                if (!itemsByOrder[item.order_id]) {
                    itemsByOrder[item.order_id] = [];
                }
                itemsByOrder[item.order_id].push(item);
            });

            // Gabungkan orders dengan items-nya
            const result = orders.map(order => ({
                ...order,
                items: itemsByOrder[order.id] || [],
            }));

            res.json({ success: true, data: result });
        });
    });
};

module.exports = {
    createOrder,
    getOrders,
    upload,
};