
const Stock = require('../models/Stock');

// @desc    Get all active stocks
// @route   GET /api/stocks
// @access  Public
const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find({ isActive: true }).sort({
      symbol: 1,
    });

    res.status(200).json({
      success: true,
      count: stocks.length,
      stocks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stocks.',
    });
  }
};

// @desc    Get a single stock by ID
// @route   GET /api/stocks/:id
// @access  Public
const getStockById = async (req, res) => {
  try {
    const stock = await Stock.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found.',
      });
    }

    res.status(200).json({
      success: true,
      stock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stock details.',
    });
  }
};

// @desc    Search stocks by symbol or company name
// @route   GET /api/stocks/search?keyword=...
// @access  Public
const searchStocks = async (req, res) => {
  try {
    const keyword = req.query.keyword?.trim();

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search keyword.',
      });
    }

    const escapedKeyword = keyword.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const stocks = await Stock.find({
      isActive: true,
      $or: [
        { symbol: { $regex: escapedKeyword, $options: 'i' } },
        { companyName: { $regex: escapedKeyword, $options: 'i' } },
      ],
    }).sort({ symbol: 1 });

    res.status(200).json({
      success: true,
      count: stocks.length,
      stocks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to search stocks.',
    });
  }
};

module.exports = {
  getStocks,
  getStockById,
  searchStocks,
};
