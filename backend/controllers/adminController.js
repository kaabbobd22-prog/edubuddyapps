const User = require('../models/User');
const Payment = require('../models/Payment');
const ExamResult = require('../models/ExamResult');

// GET /api/admin/payments
exports.getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ status: 'pending' }).populate('user', 'name email phone courseType').sort({ createdAt: -1 });
    res.json({ payments });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/admin/payments/:id/approve
exports.approvePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('user');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status = 'approved';
    payment.approvedBy = req.user._id;
    payment.approvedAt = new Date();
    await payment.save();

    // Activate course for user
    const user = await User.findById(payment.user._id);
    user.isEnrolled = true;
    if (payment.courseId) user.courseType = payment.courseId;
    await user.save();

    res.json({ message: 'Payment approved and course activated', user: { name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/admin/payments/:id/reject
exports.rejectPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    payment.status = 'rejected';
    payment.notes = req.body.notes || '';
    await payment.save();
    res.json({ message: 'Payment rejected' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -otp -otpExpiry').sort({ createdAt: -1 }).limit(100);
    res.json({ users, total: await User.countDocuments() });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const enrolledUsers = await User.countDocuments({ isEnrolled: true });
    const pendingPayments = await Payment.countDocuments({ status: 'pending' });
    const totalExams = await ExamResult.countDocuments();
    res.json({ totalUsers, enrolledUsers, pendingPayments, totalExams });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
