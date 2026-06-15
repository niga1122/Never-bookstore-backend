const Order = require('../models/Order');
const Book = require('../models/Book');

exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must have at least one item' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) {
        return res.status(404).json({ message: `Book ${item.bookId} not found` });
      }

      const qty = item.quantity || 1;
      if (book.quantity < qty) {
        return res.status(400).json({ message: `Only ${book.quantity} copy(ies) of "${book.title}" available` });
      }

      const price = item.type === 'rent' ? book.rentalPrice : book.price;
      totalAmount += price * qty;

      for (let i = 0; i < qty; i++) {
        orderItems.push({
          book: book._id,
          type: item.type,
          price,
          quantity: 1,
          rentStart: item.type === 'rent' ? new Date() : undefined,
          rentEnd: item.type === 'rent'
            ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
            : undefined,
        });
      }

      book.quantity -= qty;
      book.available = book.quantity > 0;
      await book.save();
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      status: 'completed',
    });

    const populated = await order.populate('items.book', 'title author coverImage');

    res.status(201).json({ order: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const query = {};
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('items.book', 'title author coverImage')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.book', 'title author coverImage price')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
