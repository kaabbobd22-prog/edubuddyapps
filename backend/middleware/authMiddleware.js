const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

exports.enrolledOnly = async (req, res, next) => {
  const user = req.user;
  if (!user.isEnrolled && !user.isAdmin) {
    // Check free trial
    const courseType = user.courseType;
    const freeDays = courseType === 'written' ? 1 : 3;

    if (!user.freeTrialStarted) {
      // First access — start free trial automatically
      user.freeTrialStarted = true;
      user.freeTrialStartDate = new Date();
      await user.save();
      return next();
    }

    const startDate = user.freeTrialStartDate;
    const daysPassed = Math.floor((Date.now() - startDate) / (1000 * 60 * 60 * 24));

    // Check how many days they've actually progressed
    const progress = courseType === 'written' ? user.writtenProgress : user.prelimProgress;
    const dayReached = progress.currentDay || 1;

    if (dayReached > freeDays || daysPassed > freeDays + 1) {
      return res.status(403).json({
        message: 'Free trial ended. Please subscribe to continue.',
        trialEnded: true,
        freeDays,
      });
    }
  }
  next();
};

exports.adminOnly = (req, res, next) => {
  if (!req.user.isAdmin) return res.status(403).json({ message: 'Admin only' });
  next();
};
