
const Watchlist = require('../models/Watchlist');
const Stock = require('../models/Stock');

// Add a stock to watchlist
const addToWatchlist = async (req, res) => {
  try {
    const { stockId } = req.body;

    if (!stockId || !/^[0-9a-fA-F]{24}$/.test(stockId)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid stock ID.',
      });
    }

    const stock = await Stock.findOne({
      _id: stockId,
      isActive: true,
    });

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found or inactive.',
      });
    }

    let watchlist = await Watchlist.findOne({
      user: req.user._id,
    });

    if (!watchlist) {
      watchlist = await Watchlist.create({
        user: req.user._id,
        stocks: [stock._id],
      });
    } else {
      if (
        watchlist.stocks.some(
          (id) => id.toString() === stock._id.toString()
        )
      ) {
        return res.status(409).json({
          success: false,
          message: 'Stock is already in your watchlist.',
        });
      }

      watchlist.stocks.push(stock._id);
      await watchlist.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Stock added to watchlist successfully.',
      watchlist,
    });
  } catch (error) {
    console.error('Add to watchlist error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to add stock to watchlist.',
    });
  }
};

// Get user's watchlist
const getWatchlist = async (req, res) => {
  try {
    const watchlist = await Watchlist.findOne({
      user: req.user._id,
    }).populate(
      'stocks',
      'symbol companyName currentPrice previousClose sector'
    );

    return res.status(200).json({
      success: true,
      totalStocks: watchlist ? watchlist.stocks.length : 0,
      stocks: watchlist ? watchlist.stocks : [],
    });
  } catch (error) {
    console.error('Get watchlist error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch watchlist.',
    });
  }
};

// Remove a stock from watchlist
const removeFromWatchlist = async (req, res) => {
  try {
    const { stockId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(stockId)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid stock ID.',
      });
    }

    const watchlist = await Watchlist.findOne({
      user: req.user._id,
    });

    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found.',
      });
    }

    const stockExists = watchlist.stocks.some(
      (id) => id.toString() === stockId
    );

    if (!stockExists) {
      return res.status(404).json({
        success: false,
        message: 'Stock is not in your watchlist.',
      });
    }

    watchlist.stocks = watchlist.stocks.filter(
      (id) => id.toString() !== stockId
    );

    await watchlist.save();

    return res.status(200).json({
      success: true,
      message: 'Stock removed from watchlist successfully.',
      watchlist,
    });
  } catch (error) {
    console.error('Remove from watchlist error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to remove stock from watchlist.',
    });
  }
};

module.exports = {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
};
