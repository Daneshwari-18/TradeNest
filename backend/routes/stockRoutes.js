
const express = require('express');
const router = express.Router();

const {
  getStocks,
  getStockById,
  searchStocks,
} = require('../controllers/stockController');

// @route   GET /api/stocks
// @desc    Get all active stocks
router.get('/', getStocks);

// @route   GET /api/stocks/search
// @desc    Search stocks
router.get('/search', searchStocks);

// @route   GET /api/stocks/:id
// @desc    Get stock details
router.get('/:id', getStockById);

module.exports = router;
