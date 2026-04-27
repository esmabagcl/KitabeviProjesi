const db = require('../data/database');

const authService = {
    registerUser: (username, password, role) => {
        return new Promise((resolve, reject) => {
            db.run("INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)", 
                [username, password, role || 'user'], function(err) {
                    if (err) return reject(err);
                    if (this.changes === 0) {
                        return reject({ status: 400, message: 'Bu kullanıcı adı zaten alınmış.' });
                    }
                    resolve({ success: true, id: this.lastID, username, role: role || 'user' });
                });
        });
    },

    loginUser: (username, password) => {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
                if (err) return reject(err);
                if (user && user.password === password) {
                    resolve({ success: true, role: user.role });
                } else {
                    reject({ status: 401, message: 'Geçersiz kullanıcı adı veya şifre.' });
                }
            });
        });
    }
};

module.exports = authService;
