const express = require('express');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const bookService = require('./services/bookService');
const authService = require('./services/authService');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// 1. Static Files (Frontend + Uploads)
app.use(express.static(path.join(__dirname, 'public')));

// 2. Auth API
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const result = await authService.registerUser(username, password, role);
        res.status(201).json(result);
    } catch (err) {
        res.status(err.status || 500).json({ success: false, message: err.message || "Kayıt başarısız." });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const result = await authService.loginUser(username, password);
        res.json(result);
    } catch (err) {
        res.status(err.status || 401).json({ success: false, message: err.message || "Giriş başarısız." });
    }
});

// 3. Books API
app.get('/api/books', async (req, res) => {
    try {
        const books = await bookService.getAllBooks();
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: "Veriler alınamadı." });
    }
});

app.post('/api/books', upload.single('image'), async (req, res) => {
    try {
        const bookData = req.body;
        if (req.file) bookData.image = `/uploads/${req.file.filename}`;
        const result = await bookService.addBook(bookData);
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ error: "Kitap eklenemedi." });
    }
});

app.put('/api/books/:id', upload.single('image'), async (req, res) => {
    try {
        const bookData = req.body;
        if (req.file) bookData.image = `/uploads/${req.file.filename}`;
        const result = await bookService.updateBook(req.params.id, bookData);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "Kitap güncellenemedi." });
    }
});

app.delete('/api/books/:id', async (req, res) => {
    try {
        const result = await bookService.deleteBook(req.params.id);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "Kitap silinemedi." });
    }
});

app.post('/api/books/checkout', async (req, res) => {
    try {
        const { bookIds } = req.body;
        const result = await bookService.checkout(bookIds);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "İşlem başarısız." });
    }
});

app.post('/api/books/admin/reset', async (req, res) => {
    try {
        const result = await bookService.resetToGoldenState();
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "Sıfırlama başarısız." });
    }
});

// 4. 404 for API
app.use('/api', (req, res) => {
    res.status(404).json({ error: "API endpoint bulunamadı." });
});

// 5. SPA Fallback
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, () => {
    console.log(`Sistem localhost:${PORT} üzerinde aktif!`);
});