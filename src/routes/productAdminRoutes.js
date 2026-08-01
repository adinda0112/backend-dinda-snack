const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const authMiddleware = require("../middleware/authMiddleware");

const {
    productList,
    addProductForm,
    addProduct,
    editProductForm,
    updateProduct,
    deleteProduct,
} = require("../controllers/productAdminController");

router.get("/", authMiddleware, productList);

router.get("/add", authMiddleware, addProductForm);
router.post("/add", authMiddleware, upload.single("image"), addProduct);

router.get("/edit/:id", authMiddleware, editProductForm);
router.post("/edit/:id", authMiddleware, upload.single("image"), updateProduct);

router.get("/delete/:id", authMiddleware, deleteProduct);

module.exports = router;