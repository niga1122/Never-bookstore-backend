const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  isbn: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: '' },
  genre: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  rentalPrice: { type: Number, default: 0, min: 0 },
  quantity: { type: Number, default: 1, min: 0 },
  available: { type: Boolean, default: true },
  coverImage: { type: String, default: '' },
  publishedYear: { type: Number },
  pages: { type: Number },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Book', bookSchema);
