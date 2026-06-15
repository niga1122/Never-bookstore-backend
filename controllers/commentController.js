const Comment = require('../models/Comment');
const Book = require('../models/Book');

exports.getComments = async (req, res) => {
  try {
    const { bookId } = req.params;
    const comments = await Comment.find({ book: bookId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text, rating } = req.body;
    const { bookId } = req.params;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const comment = await Comment.create({
      book: bookId,
      user: req.user._id,
      text,
      rating: rating || 0,
    });

    const populated = await comment.populate('user', 'name avatar');

    if (rating > 0) {
      const allComments = await Comment.find({ book: bookId, rating: { $gt: 0 } });
      const avgRating = allComments.reduce((sum, c) => sum + c.rating, 0) / allComments.length;
      await Book.findByIdAndUpdate(bookId, { $set: { rating: Math.round(avgRating * 10) / 10 } });
    }

    res.status(201).json({ comment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
