const User = require('../models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendOTP = async (phone, otp) => {
  try {
    // BulkSMSBD API
    const message = `Your EduBuddy OTP is: ${otp}. Valid for 10 minutes.`;
    const url = `https://bulksmsbd.net/api/smsapi?api_key=${process.env.SMS_API}&type=text&number=${phone}&senderid=${process.env.SMS_SENDER_ID}&message=${encodeURIComponent(message)}`;
    await axios.get(url);
    console.log(`✅ OTP sent to ${phone}: ${otp}`);
  } catch (err) {
    console.error('SMS send error:', err.message);
    // Don't throw — allow registration even if SMS fails in dev
  }
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, courseType } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'সব তথ্য পূরণ করুন' });
    }

    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists) {
      return res.status(400).json({ message: 'Email বা Phone ইতোমধ্যে registered' });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({ name, email, phone, password, courseType: courseType || 'prelim', otp, otpExpiry });
    await sendOTP(phone, otp);

    res.status(201).json({ message: `OTP sent to ${phone}`, userId: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.otp !== otp) return res.status(400).json({ message: 'ভুল OTP' });
    if (user.otpExpiry < new Date()) return res.status(400).json({ message: 'OTP expired. Resend করুন।' });

    user.isVerified = true;
    user.isEnrolled = false; // Will be set true after payment (or stays for free trial)
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, courseType: user.courseType, isEnrolled: user.isEnrolled } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/resend-otp
exports.resendOTP = async (req, res) => {
  try {
    const { phone } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    await sendOTP(phone, otp);

    res.json({ message: 'OTP resent successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Email বা Password ভুল' });
    if (!user.isVerified) return res.status(400).json({ message: 'Phone number verify করুন' });

    const match = await user.matchPassword(password);
    if (!match) return res.status(400).json({ message: 'Email বা Password ভুল' });

    const token = generateToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        courseType: user.courseType,
        isEnrolled: user.isEnrolled,
        isAdmin: user.isAdmin,
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp -otpExpiry');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
