const jwt = require("jsonwebtoken");

// Middleware untuk admin web (session-based)
const adminAuthMiddleware = (req, res, next) => {
    if (!req.session.admin) {
        return res.redirect("/admin/login");
    }
    next();
};

// Middleware untuk user API (JWT-based)
const userAuthMiddleware = (req, res, next) => {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Token tidak ditemukan. Silakan login terlebih dahulu.",
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, name, email, phone }
        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Token tidak valid atau sudah kadaluarsa.",
        });
    }
};

module.exports = adminAuthMiddleware;
module.exports.userAuth = userAuthMiddleware;