const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/paymentController');

router.post('/submit', protect, ctrl.submitPayment);
router.get('/my-payments', protect, ctrl.getMyPayments);

module.exports = router;
