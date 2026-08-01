const db = require("../config/db");
const bcrypt = require("bcrypt");

const loginPage = (req, res) => {
    res.render("login");
};

const login = (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM admins WHERE username = ?",
        [username],
        async (err, results) => {

            if (err) {
                return res.send(err.message);
            }

            if (results.length === 0) {
                return res.send("Username atau password salah");
            }

            const admin = results[0];

            const match = await bcrypt.compare(
                password,
                admin.password
            );

            if (!match) {
                return res.send("Username atau password salah");
            }

            req.session.admin = {
                id: admin.id,
                username: admin.username
            };

            res.redirect("/admin");

        }
    );
};

const logout = (req, res) => {

    req.session.destroy(() => {

        res.redirect("/admin/login");

    });

};

module.exports = {
    loginPage,
    login,
    logout,
};