require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Book = require('./models/Book');
const User = require('./models/User');

const books = [
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'Classic', price: 12.99, rentalPrice: 3.99, quantity: 5, description: 'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.', publishedYear: 1925, pages: 180 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genre: 'Classic', price: 14.99, rentalPrice: 4.49, quantity: 3, description: 'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.', publishedYear: 1960, pages: 281 },
  { title: '1984', author: 'George Orwell', isbn: '9780451524935', genre: 'Dystopian', price: 11.99, rentalPrice: 3.49, quantity: 7, description: 'A dystopian social science fiction novel and cautionary tale about the future of totalitarianism.', publishedYear: 1949, pages: 328 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', genre: 'Romance', price: 10.99, rentalPrice: 2.99, quantity: 4, description: 'A romantic novel of manners that follows the character development of Elizabeth Bennet.', publishedYear: 1813, pages: 432 },
  { title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '9780316769488', genre: 'Fiction', price: 13.99, rentalPrice: 3.99, quantity: 6, description: 'The story of Holden Caulfield and his teenage angst and alienation in New York City.', publishedYear: 1951, pages: 234 },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', genre: 'Fantasy', price: 15.99, rentalPrice: 4.99, quantity: 8, description: 'Bilbo Baggins embarks on an unexpected journey to reclaim the lost Dwarf Kingdom of Erebor.', publishedYear: 1937, pages: 310 },
  { title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', isbn: '9780590353427', genre: 'Fantasy', price: 16.99, rentalPrice: 5.49, quantity: 10, description: 'The first novel in the Harry Potter series about a young wizard discovering his magical heritage.', publishedYear: 1997, pages: 309 },
  { title: 'The Da Vinci Code', author: 'Dan Brown', isbn: '9780307474278', genre: 'Thriller', price: 12.99, rentalPrice: 3.99, quantity: 5, description: 'A mystery thriller novel exploring an alternative religious history.', publishedYear: 2003, pages: 489 },
  { title: 'The Alchemist', author: 'Paulo Coelho', isbn: '9780062315007', genre: 'Fiction', price: 11.99, rentalPrice: 3.49, quantity: 6, description: 'A young Andalusian shepherd follows his dream to find treasure at the Egyptian pyramids.', publishedYear: 1988, pages: 197 },
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', isbn: '9780062316097', genre: 'Non-Fiction', price: 18.99, rentalPrice: 5.99, quantity: 4, description: 'A groundbreaking narrative of humanity\'s creation and evolution.', publishedYear: 2011, pages: 443 },
  { title: 'The Lean Startup', author: 'Eric Ries', isbn: '9780307887894', genre: 'Business', price: 16.99, rentalPrice: 4.99, quantity: 5, description: 'How today\'s entrepreneurs use continuous innovation to create radically successful businesses.', publishedYear: 2011, pages: 336 },
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', genre: 'Sci-Fi', price: 14.99, rentalPrice: 4.49, quantity: 7, description: 'Set in the distant future, this epic tale explores politics, religion, and ecology on the desert planet Arrakis.', publishedYear: 1965, pages: 688 },
  { title: 'The Shining', author: 'Stephen King', isbn: '9780307743657', genre: 'Horror', price: 13.99, rentalPrice: 3.99, quantity: 3, description: 'Jack Torrance becomes the winter caretaker of the Overlook Hotel, where supernatural forces drive him toward madness.', publishedYear: 1977, pages: 447 },
  { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', genre: 'Self-Help', price: 15.99, rentalPrice: 4.99, quantity: 9, description: 'An easy and proven way to build good habits and break bad ones.', publishedYear: 2018, pages: 320 },
  { title: 'The Art of War', author: 'Sun Tzu', isbn: '9781590302255', genre: 'Philosophy', price: 9.99, rentalPrice: 2.49, quantity: 5, description: 'An ancient Chinese military treatise that has become a classic of strategy and philosophy.', publishedYear: -500, pages: 273 },
  { title: 'Brave New World', author: 'Aldous Huxley', isbn: '9780060850524', genre: 'Dystopian', price: 11.99, rentalPrice: 3.49, quantity: 4, description: 'A futuristic society where humans are genetically modified and socially conditioned.', publishedYear: 1932, pages: 311 },
  { title: 'The Martian', author: 'Andy Weir', isbn: '9780553418026', genre: 'Sci-Fi', price: 14.99, rentalPrice: 4.49, quantity: 6, description: 'An astronaut stranded on Mars must use his ingenuity to survive.', publishedYear: 2011, pages: 369 },
  { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '9780307588371', genre: 'Thriller', price: 12.99, rentalPrice: 3.99, quantity: 5, description: 'A mystery thriller about a wife\'s disappearance and the secrets that unravel.', publishedYear: 2012, pages: 432 },
  { title: 'The Road', author: 'Cormac McCarthy', isbn: '9780307387899', genre: 'Fiction', price: 11.99, rentalPrice: 3.49, quantity: 3, description: 'A father and son journey through a post-apocalyptic America.', publishedYear: 2006, pages: 287 },
  { title: 'Educated', author: 'Tara Westover', isbn: '9780399590504', genre: 'Memoir', price: 16.99, rentalPrice: 5.49, quantity: 4, description: 'A memoir about a woman who grows up in a survivalist family and eventually earns a PhD from Cambridge.', publishedYear: 2018, pages: 334 },
];

async function seed() {
  await connectDB();

  const adminExists = await User.findOne({ email: 'admin@bookstore.com' });
  if (!adminExists) {
    await User.create({ name: 'Admin', email: 'admin@bookstore.com', password: 'admin123', role: 'admin' });
    console.log('Admin created: admin@bookstore.com / admin123');
  }

  const userExists = await User.findOne({ email: 'user@bookstore.com' });
  if (!userExists) {
    await User.create({ name: 'User', email: 'user@bookstore.com', password: 'user123', role: 'user' });
    console.log('User created: user@bookstore.com / user123');
  }

  await Book.deleteMany({});
  await Book.insertMany(books);
  console.log(`Seeded ${books.length} books`);

  mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
