const express = require('express');
const cors = require('cors');


const app = express();
app.use(cors());
app.use(express.json());

// Initialize SQLite Database File
const Database = require('better-sqlite3');
const db = new Database('books.db');

// Create table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    price REAL NOT NULL
  )
`);

// Create 'books' Table
db.run(`CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  author TEXT,
  price REAL,
  category TEXT
)`);

// REST API Routes
// 1. READ ALL
app.get('/api/books', (req, res) => {
  db.all('SELECT * FROM books', [], (err, rows) => res.json(rows));
});

// 2. CREATE
app.post('/api/books', (req, res) => {
  const { title, author, price, category } = req.body;
  db.run(
    'INSERT INTO books (title, author, price, category) VALUES (?, ?, ?, ?)',
    [title, author, price, category],
    function () { res.json({ id: this.lastID, title, author, price, category }); }
  );
});

// 3. UPDATE
app.put('/api/books/:id', (req, res) => {
  const { title, author, price, category } = req.body;
  db.run(
    'UPDATE books SET title = ?, author = ?, price = ?, category = ? WHERE id = ?',
    [title, author, price, category, req.params.id],
    () => res.json({ message: 'Updated successfully' })
  );
});

// 4. DELETE
app.delete('/api/books/:id', (req, res) => {
  db.run('DELETE FROM books WHERE id = ?', [req.params.id], () => {
    res.json({ message: 'Deleted successfully' });
  });
});

const path = require('path');

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve index.html for all requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(5000, () => console.log('Backend server running on http://localhost:5000'));