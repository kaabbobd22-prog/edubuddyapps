const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const progressSchema = new mongoose.Schema({
  currentDay: { type: Number, default: 1 },
  completedDays: [Number],
  subjectsCompletedToday: [String],
  modulesCompletedToday: [String],
  dayFinalTestPassed: { type: Boolean, default: false },
  streak: { type: Number, default: 0 },
  lastActivityDate: Date,
  badge: { type: String, default: '' },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  courseType: { type: String, enum: ['prelim', 'written', 'combo'], default: 'prelim' },

  isVerified: { type: Boolean, default: false },
  isEnrolled: { type: Boolean, default: false },
  otp: String,
  otpExpiry: Date,

  // Free trial tracking
  freeTrialStarted: { type: Boolean, default: false },
  freeTrialStartDate: Date,

  prelimProgress: { type: progressSchema, default: () => ({}) },
  writtenProgress: { type: progressSchema, default: () => ({}) },

  isAdmin: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
