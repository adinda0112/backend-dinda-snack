const db = require("../config/db");

const dashboard = (req, res) => {

    db.query("SELECT COUNT(*) AS totalProducts FROM products", (err1, productResult) => {

        if (err1) return res.send(err1.message);

        db.query("SELECT COUNT(*) AS totalOrders FROM orders", (err2, orderResult) => {

            if (err2) return res.send(err2.message);

            db.query(
                "SELECT COUNT(*) AS pendingOrders FROM orders WHERE status='Pending'",
                (err3, pendingResult) => {

                    if (err3) return res.send(err3.message);

                    db.query(
                        "SELECT IFNULL(SUM(total_price),0) AS totalRevenue FROM orders WHERE status='Selesai'",
                        (err4, revenueResult) => {

                            if (err4) return res.send(err4.message);

                            db.query(
                                "SELECT * FROM orders ORDER BY created_at DESC",
                                (err5, orders) => {
                                    if (err5) return res.send(err5.message);

                                    const orderIds = orders.map(o => o.id);
                                    let itemSql = "SELECT * FROM order_items WHERE order_id IN (?)";
                                    if (orderIds.length === 0) itemSql = "SELECT * FROM order_items WHERE 1=0";

                                    db.query(itemSql, [orderIds.length > 0 ? orderIds : [0]], (errItems, items) => {
                                        if (errItems) return res.send(errItems.message);

                                        // Group items by order
                                        const itemsByOrder = {};
                                        items.forEach(item => {
                                            if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
                                            itemsByOrder[item.order_id].push(item);
                                        });

                                        const ordersWithItems = orders.map(order => ({
                                            ...order,
                                            items: itemsByOrder[order.id] || []
                                        }));

                                        db.query(
                                            `
                                            SELECT
                                                DATE(created_at) AS tanggal,
                                                SUM(total_price) AS omzet
                                            FROM orders
                                            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
                                              AND status='Selesai'
                                            GROUP BY DATE(created_at)
                                            ORDER BY DATE(created_at)
                                            `,
                                            (err6, chartResult) => {
                                                if (err6) return res.send(err6.message);

                                                res.render("dashboard", {
                                                    orders: ordersWithItems,
                                                    totalProducts: productResult[0].totalProducts,
                                                    totalOrders: orderResult[0].totalOrders,
                                                    pendingOrders: pendingResult[0].pendingOrders,
                                                    totalRevenue: revenueResult[0].totalRevenue,
                                                    chartData: chartResult
                                                });
                                            }
                                        );
                                    });
                                }
                            );

                        }
                    );

                }
            );

        });

    });

};

const updateStatus = (req, res) => {
    const { id } = req.params;

    const getStatusSql = `
    SELECT status
    FROM orders
    WHERE id = ?
  `;

    db.query(getStatusSql, [id], (err, result) => {
        if (err) return res.send(err.message);

        if (result.length === 0) {
            return res.send("Pesanan tidak ditemukan");
        }

        const currentStatus = result[0].status;

        let nextStatus;

        switch (currentStatus) {
            case "Pending":
                nextStatus = "Diproses";
                break;

            case "Diproses":
                nextStatus = "Dikirim";
                break;

            case "Dikirim":
                nextStatus = "Selesai";
                break;

            default:
                nextStatus = "Selesai";
        }

        db.query(
            "UPDATE orders SET status=? WHERE id=?",
            [nextStatus, id],
            (err) => {
                if (err) return res.send(err.message);

                res.redirect("/admin");
            }
        );
    });
};

module.exports = {
    dashboard,
    updateStatus,
};