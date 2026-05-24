const express = require('express');
const router = express.Router();
const { protect, enrolledOnly } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/prelimController');

router.use(protect, enrolledOnly);

router.get('/dashboard', ctrl.getDashboard);
router.get('/today-lesson', ctrl.getTodayLesson);
router.post('/topic-resource', ctrl.getTopicResource);
router.post('/ask-ai', ctrl.askAI);
router.post('/generate-exam', ctrl.generateSubjectExam);
router.post('/submit-subject-exam', ctrl.submitSubjectExam);
router.post('/generate-day-final', ctrl.generateDayFinalExam);
router.post('/submit-day-final', ctrl.submitDayFinal);

module.exports = router;
