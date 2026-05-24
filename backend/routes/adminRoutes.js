const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/payments', ctrl.getPendingPayments);
router.post('/payments/:id/approve', ctrl.approvePayment);
router.post('/payments/:id/reject', ctrl.rejectPayment);
router.get('/users', ctrl.getUsers);
router.get('/stats', ctrl.getStats);

module.exports = router;
