const Book = require('../models/Book');

exports.getBooks = async (req, res) => {
  try {
    const { search, genre, available, page = 1, limit = 12 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ];
    }
    if (genre) query.genre = { $regex: genre, $options: 'i' };
    if (available !== undefined) query.available = available === 'true';

    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ books, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json({ book });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createBook = async (req, res) => {
  try {
    const { title, author, isbn, description, genre, price, rentalPrice, quantity, coverImage, publishedYear, pages } = req.body;

    const existing = await Book.findOne({ isbn });
    if (existing) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = await Book.create({
      title, author, isbn, description, genre, price, rentalPrice,
      quantity, coverImage, publishedYear, pages,
      available: quantity > 0,
    });

    res.status(201).json({ book });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const updates = req.body;
    if (updates.quantity !== undefined) {
      updates.available = updates.quantity > 0;
    }
    const book = await Book.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json({ book });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getGenres = async (req, res) => {
  try {
    const genres = await Book.distinct('genre');
    res.json({ genres });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
