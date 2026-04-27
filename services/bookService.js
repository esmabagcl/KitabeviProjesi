const db = require('../data/database');
const initialData = require('../data/initialData');
const fs = require('fs');
const path = require('path');

const bookService = {
    getAllBooks: () => {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM books", [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    addBook: (book) => {
        return new Promise((resolve, reject) => {
            const { title, subtitle, author, price, sales, image } = book;
            db.run("INSERT INTO books (title, subtitle, author, price, sales, image) VALUES (?, ?, ?, ?, ?, ?)",
                [title, subtitle || null, author, price, sales || 0, image || null], function(err) {
                    if (err) return reject(err);
                    resolve({ id: this.lastID, ...book });
                });
        });
    },

    updateBook: (id, book) => {
        return new Promise((resolve, reject) => {
            const { title, subtitle, author, price, sales, image } = book;
            db.run("UPDATE books SET title=?, subtitle=?, author=?, price=?, sales=?, image=? WHERE id=?",
                [title, subtitle, author, price, sales, image, id], (err) => {
                    if (err) return reject(err);
                    resolve({ id, ...book });
                });
        });
    },

    deleteBook: (id) => {
        return new Promise((resolve, reject) => {
            db.run("DELETE FROM books WHERE id=?", [id], (err) => {
                if (err) return reject(err);
                resolve({ success: true });
            });
        });
    },

    checkout: (bookIds) => {
        return new Promise((resolve, reject) => {
            if (!Array.isArray(bookIds) || bookIds.length === 0) return resolve({ success: true });
            
            db.serialize(() => {
                db.run("BEGIN TRANSACTION");
                const stmt = db.prepare("UPDATE books SET sales = sales + 1 WHERE id = ?");
                bookIds.forEach(id => stmt.run(id));
                stmt.finalize((err) => {
                    if (err) { db.run("ROLLBACK"); return reject(err); }
                    db.run("COMMIT", (commitErr) => {
                        if (commitErr) { db.run("ROLLBACK"); return reject(commitErr); }
                        resolve({ message: "Satın alma başarılı!" });
                    });
                });
            });
        });
    },

    resetToGoldenState: () => {
        const uploadsDir = path.join(__dirname, '../public/uploads');
        return new Promise((resolve, reject) => {
            db.serialize(() => {
                db.run("BEGIN TRANSACTION");
                db.run("DELETE FROM books");
                db.run("DELETE FROM sqlite_sequence WHERE name='books'");

                const stmt = db.prepare("INSERT INTO books (id, title, subtitle, author, price, sales, image) VALUES (?, ?, ?, ?, ?, ?, ?)");
                initialData.forEach(book => {
                    stmt.run(book.id, book.title, book.subtitle || null, book.author, book.price, book.sales || 0, book.image || null);
                });

                stmt.finalize((err) => {
                    if (err) { db.run("ROLLBACK"); return reject(err); }
                    db.run("COMMIT", (commitErr) => {
                        if (commitErr) { db.run("ROLLBACK"); return reject(commitErr); }
                        
                        // Preserve default images while cleaning uploads
                        try {
                            if (fs.existsSync(uploadsDir)) {
                                const files = fs.readdirSync(uploadsDir);
                                const defaults = ['saatleri_ayarlama.jpg', 'benim_adim_kirmizi.jpg', 'tutunamayanlar.jpg'];
                                files.forEach(file => {
                                    if (!defaults.includes(file)) fs.unlinkSync(path.join(uploadsDir, file));
                                });
                            }
                        } catch (e) { console.error(e); }
                        
                        resolve({ message: "Sistem demo verileriyle sıfırlandı!" });
                    });
                });
            });
        });
    }
};

module.exports = bookService;