const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: String,
  question: String,
  userAnswer: String,
  correctAnswer: String,
  isCorrect: Boolean,
  aiExplanation: String,
}, { _id: false });

const examResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseType: { type: String, enum: ['prelim', 'written', 'combo'] },
  day: Number,
  subject: String,
  examType: { type: String, enum: ['subject', 'module', 'day_final'] },
  totalQuestions: Number,
  correctAnswers: Number,
  score: Number,
  passed: Boolean,
  cutMark: Number,
  answers: [answerSchema],
  attemptNumber: { type: Number, default: 1 },
}, { timestamps: true });

module.exports = mongoose.model('ExamResult', examResultSchema);
