const db = require("../config/db");

const getAllProducts = (req, res) => {
  const sql = "SELECT * FROM products ORDER BY id ASC";

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }

    res.json({
      success: true,
      data: results,
    });
  });
};

module.exports = {
  getAllProducts,
};