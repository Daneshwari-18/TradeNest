
const express = require('express');
const router = express.Router();
const { buyStock, sellStock } = require('../controllers/tradingController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/trading/buy
// @desc    Buy stocks using virtual money
// @access  Private
router.post('/buy', protect, buyStock);
router.post('/sell', protect, sellStock);

module.exports = router;
