// Replace this URL with your MockAPI URL
const API_URL = '/api/books';

// DOM Elements
const bookForm = document.getElementById('book-form');
const bookIdInput = document.getElementById('book-id');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const priceInput = document.getElementById('price');
const categoryInput = document.getElementById('category');
const booksTableBody = document.getElementById('books-table-body');
const formTitle = document.getElementById('form-title');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

// Fetch and Render Books (READ)
async function fetchBooks() {
  try {
    const response = await fetch(API_URL);
    const books = await response.json();
    renderBooks(books);
  } catch (error) {
    booksTableBody.innerHTML = `<tr><td colspan="5" class="text-center">Failed to load books. Update API URL in script.js.</td></tr>`;
  }
}

function renderBooks(books) {
  booksTableBody.innerHTML = '';
  
  if (books.length === 0) {
    booksTableBody.innerHTML = `<tr><td colspan="5" class="text-center">No books available in inventory.</td></tr>`;
    return;
  }

  books.forEach(book => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(book.title)}</strong></td>
      <td>${escapeHtml(book.author)}</td>
      <td>$${parseFloat(book.price).toFixed(2)}</td>
      <td>${escapeHtml(book.category)}</td>
      <td>
        <div class="action-btns">
          <button class="btn secondary sm" onclick="editBook('${book.id}', '${escapeHtml(book.title)}', '${escapeHtml(book.author)}', ${book.price}, '${escapeHtml(book.category)}')">Edit</button>
          <button class="btn danger sm" onclick="deleteBook('${book.id}')">Delete</button>
        </div>
      </td>
    `;
    booksTableBody.appendChild(tr);
  });
}

// Add or Update Book (CREATE / UPDATE)
bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = bookIdInput.value;
  const bookData = {
    title: titleInput.value,
    author: authorInput.value,
    price: parseFloat(priceInput.value),
    category: categoryInput.value
  };

  try {
    if (id) {
      // UPDATE (PUT)
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData)
      });
    } else {
      // CREATE (POST)
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData)
      });
    }

    resetForm();
    fetchBooks();
  } catch (error) {
    alert('Error saving book: ' + error.message);
  }
});

// Edit Book Setup
function editBook(id, title, author, price, category) {
  bookIdInput.value = id;
  titleInput.value = title;
  authorInput.value = author;
  priceInput.value = price;
  categoryInput.value = category;

  formTitle.textContent = 'Edit Book Details';
  saveBtn.textContent = 'Update Book';
  cancelBtn.style.display = 'inline-block';
}

// Delete Book (DELETE)
async function deleteBook(id) {
  if (confirm('Are you sure you want to delete this book?')) {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchBooks();
    } catch (error) {
      alert('Error deleting book');
    }
  }
}

// Cancel Editing
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
  bookIdInput.value = '';
  bookForm.reset();
  formTitle.textContent = 'Add New Book';
  saveBtn.textContent = 'Add Book';
  cancelBtn.style.display = 'none';
}

function escapeHtml(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// Initial Load
fetchBooks();