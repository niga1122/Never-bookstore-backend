const Request = require('../models/Request');

exports.getRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const total = await Request.countDocuments(query);
    const requests = await Request.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ requests, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const { title, author, isbn, reason } = req.body;
    const bookRequest = await Request.create({
      user: req.user._id,
      title,
      author,
      isbn,
      reason,
    });
    res.status(201).json({ request: bookRequest });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, adminResponse } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const bookRequest = await Request.findByIdAndUpdate(
      req.params.id,
      { $set: { status, adminResponse, updatedAt: Date.now() } },
      { new: true }
    ).populate('user', 'name email');
    if (!bookRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json({ request: bookRequest });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
