const db = require("../config/db");

const productList = (req, res) => {
    db.query(
        "SELECT * FROM products ORDER BY id DESC",
        (err, results) => {

            if (err) {
                return res.send(err.message);
            }

            res.render("products", {
                products: results
            });

        }
    );
};

const addProductForm = (req, res) => {
    res.render("addProduct");
};

const addProduct = (req, res) => {

    const {
        name,
        category,
        price,
        description
    } = req.body;

    const image = req.file
        ? req.file.filename
        : null;

    const sql = `
        INSERT INTO products
        (name, category, price, description, image)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, category, price, description, image],
        (err) => {

            if (err) {
                return res.send(err.message);
            }

            res.redirect("/admin/products");
        }
    );
};

const editProductForm = (req, res) => {

    const { id } = req.params;

    db.query(
        "SELECT * FROM products WHERE id = ?",
        [id],
        (err, results) => {

            if (err) {
                return res.send(err.message);
            }

            if (results.length === 0) {
                return res.send("Produk tidak ditemukan");
            }

            res.render("editProduct", {
                product: results[0]
            });

        }
    );
};

const updateProduct = (req, res) => {

    const { id } = req.params;

    const {
        name,
        category,
        price,
        description
    } = req.body;

    db.query(
        "SELECT image FROM products WHERE id = ?",
        [id],
        (err, result) => {

            if (err) {
                return res.send(err.message);
            }

            let image = result[0].image;

            if (req.file) {
                image = req.file.filename;
            }

            const sql = `
                UPDATE products
                SET
                    name = ?,
                    category = ?,
                    price = ?,
                    description = ?,
                    image = ?
                WHERE id = ?
            `;

            db.query(
                sql,
                [name, category, price, description, image, id],
                (err) => {

                    if (err) {
                        return res.send(err.message);
                    }

                    res.redirect("/admin/products");
                }
            );

        }
    );

};

const deleteProduct = (req, res) => {

    const { id } = req.params;

    db.query(
        "DELETE FROM products WHERE id = ?",
        [id],
        (err) => {

            if (err) {
                return res.send(err.message);
            }

            res.redirect("/admin/products");
        }
    );
};

module.exports = {
    productList,
    addProductForm,
    addProduct,
    editProductForm,
    updateProduct,
    deleteProduct,
};