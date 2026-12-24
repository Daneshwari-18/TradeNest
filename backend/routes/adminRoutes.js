
const express = require('express');
const router = express.Router();

const {
  getAllUsers,
  getAllStocks,
  createStock,
  updateStock,
  updateStockStatus,
} = require('../controllers/adminController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// Admin user management
router.get('/users', protect, adminOnly, getAllUsers);

// Admin stock management
router.get('/stocks', protect, adminOnly, getAllStocks);
router.post('/stocks', protect, adminOnly, createStock);
router.put('/stocks/:id', protect, adminOnly, updateStock);
router.patch('/stocks/:id/status', protect, adminOnly, updateStockStatus);

module.exports = router;
