const Payment = require('../models/Payment');
const User = require('../models/User');

// POST /api/payment/submit
exports.submitPayment = async (req, res) => {
  try {
    const { transactionId, phone, courseId } = req.body;
    if (!transactionId || !phone) return res.status(400).json({ message: 'Transaction ID ও Phone দিন' });

    const existing = await Payment.findOne({ transactionId });
    if (existing) return res.status(400).json({ message: 'এই Transaction ID আগেই submit করা হয়েছে' });

    await Payment.create({ user: req.user._id, transactionId, phone, courseId: courseId || req.user.courseType });
    res.json({ message: 'Payment submitted! আমরা verify করে course activate করব।' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/payment/my-payments
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ payments });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
