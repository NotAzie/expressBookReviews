const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let users = require("./auth_users.js").users;
const public_users = express.Router();

// The book data is served by this app's data endpoint and is retrieved over
// HTTP with Axios (async/await) so every route handles success and error cases.
const BOOKS_DATA_URL = process.env.BOOKS_DATA_URL || 'http://localhost:5000/books-data';

async function getBooks() {
  try {
    const response = await axios.get(BOOKS_DATA_URL, { timeout: 5000 });
    if (!response.data) {
      throw new Error('Empty book data');
    }
    return response.data;
  } catch (error) {
    throw new Error('Unable to retrieve book data: ' + error.message);
  }
}

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (!username || !password) {
    return res.status(200).json({ message: "Username and password are required" });
  }
  const user = users.find(u => u.username === username);
  if (user) {
    return res.status(200).json({ message: "User already exists" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered" });
});

// Data source for the shop (the book data itself)
public_users.get('/books-data', function (req, res) {
  return res.status(200).json(books);
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getBooks();
    return res.status(200).json(allBooks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const allBooks = await getBooks();
    const book = allBooks[isbn];
    if (book) {
      return res.status(200).json(book);
    }
    return res.status(404).json({ message: "Book not found" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  try {
    const allBooks = await getBooks();
    const filtered = Object.values(allBooks).filter(b => b.author.toLowerCase() === author);
    return res.status(200).json(filtered);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title.toLowerCase();
  try {
    const allBooks = await getBooks();
    const filtered = Object.values(allBooks).filter(b => b.title.toLowerCase() === title);
    return res.status(200).json(filtered);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get book review
public_users.get('/review/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const allBooks = await getBooks();
    const book = allBooks[isbn];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json(book.reviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports.general = public_users;
