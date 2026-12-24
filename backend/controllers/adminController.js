
const User = require('../models/User');
const Stock = require('../models/Stock');

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Admin only
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users.',
    });
  }
};

// @desc    Add a new stock
// @route   POST /api/admin/stocks
// @access  Admin only
const createStock = async (req, res) => {
  try {
    const {
      symbol,
      companyName,
      currentPrice,
      previousClose,
      sector,
      description,
    } = req.body;

    if (
      !symbol ||
      !companyName ||
      currentPrice === undefined ||
      previousClose === undefined ||
      !sector
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required stock details.',
      });
    }

    if (
      typeof currentPrice !== 'number' ||
      typeof previousClose !== 'number' ||
      !Number.isFinite(currentPrice) ||
      !Number.isFinite(previousClose) ||
      currentPrice <= 0 ||
      previousClose <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock prices must be positive numbers.',
      });
    }

    const normalizedSymbol = symbol.trim().toUpperCase();

    const existingStock = await Stock.findOne({
      symbol: normalizedSymbol,
    });

    if (existingStock) {
      return res.status(409).json({
        success: false,
        message: 'A stock with this symbol already exists.',
      });
    }

    const stock = await Stock.create({
      symbol: normalizedSymbol,
      companyName: companyName.trim(),
      currentPrice,
      previousClose,
      sector: sector.trim(),
      description: description?.trim() || '',
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Stock added successfully.',
      stock,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to add stock.',
    });
  
  }
};

// @desc    Update stock details
// @route   PUT /api/admin/stocks/:id
// @access  Admin only
const updateStock = async (req, res) => {
  try {
    const {
      companyName,
      currentPrice,
      previousClose,
      sector,
      description,
    } = req.body;

    const updates = {};

    if (companyName !== undefined) {
      if (typeof companyName !== 'string' || !companyName.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Company name cannot be empty.',
        });
      }
      updates.companyName = companyName.trim();
    }

    if (currentPrice !== undefined) {
      if (
        typeof currentPrice !== 'number' ||
        !Number.isFinite(currentPrice) ||
        currentPrice <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Current price must be a positive number.',
        });
      }
      updates.currentPrice = currentPrice;
    }

    if (previousClose !== undefined) {
      if (
        typeof previousClose !== 'number' ||
        !Number.isFinite(previousClose) ||
        previousClose <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Previous closing price must be a positive number.',
        });
      }
      updates.previousClose = previousClose;
    }

    if (sector !== undefined) {
      if (typeof sector !== 'string' || !sector.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Sector cannot be empty.',
        });
      }
      updates.sector = sector.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Description must be text.',
        });
      }
      updates.description = description.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update.',
      });
    }

    const stock = await Stock.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Stock updated successfully.',
      stock,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update stock.',
    });
  }
};


// @desc    Activate or deactivate a stock
// @route   PATCH /api/admin/stocks/:id/status
// @access  Admin only
const updateStockStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Please provide isActive as true or false.',
      });
    }

    const stock = await Stock.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Stock ${isActive ? 'activated' : 'deactivated'} successfully.`,
      stock,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update stock status.',
    });
  }
};



// @desc    Get all stocks, including inactive stocks
// @route   GET /api/admin/stocks
// @access  Admin only
const getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ symbol: 1 });

    return res.status(200).json({
      success: true,
      totalStocks: stocks.length,
      stocks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve stocks.',
    });
  }
};



module.exports = {
  getAllUsers,
  getAllStocks,
  createStock,
  updateStock,
  updateStockStatus,
};

