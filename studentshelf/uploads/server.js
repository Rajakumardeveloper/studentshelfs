const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// API Routes
app.get('/api/books', (req, res) => {
    try {
        const booksPath = path.join(__dirname, 'books.json');
        let books = [];
        
        if (fs.existsSync(booksPath)) {
            const data = fs.readFileSync(booksPath, 'utf8');
            books = JSON.parse(data);
        }
        
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read books' });
    }
});

app.post('/api/save-book', (req, res) => {
    try {
        const bookData = req.body;
        
        // Validate required fields
        if (!bookData.title || !bookData.author || !bookData.price) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Add ID and timestamp
        bookData.id = Date.now().toString();
        bookData.createdAt = new Date().toISOString();

        const booksPath = path.join(__dirname, 'books.json');
        let books = [];
        
        // Read existing books
        if (fs.existsSync(booksPath)) {
            const data = fs.readFileSync(booksPath, 'utf8');
            books = JSON.parse(data);
        }
        
        // Add new book
        books.push(bookData);
        
        // Save back to file
        fs.writeFileSync(booksPath, JSON.stringify(books, null, 2));
        
        res.json({ 
            success: true, 
            message: 'Book saved successfully',
            id: bookData.id 
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save book: ' + error.message });
    }
});

// Serve HTML files for direct URL access
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/buy', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'buy.html'));
});

app.get('/sell', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'sell.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`STUDENTSHELF server running on port ${PORT}`);
});