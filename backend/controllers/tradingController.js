
const mongoose = require('mongoose');

const User = require('../models/User');
const Stock = require('../models/Stock');
const Holding = require('../models/Holding');
const Transaction = require('../models/Transaction');

// @desc    Buy stocks using virtual money
// @route   POST /api/trading/buy
// @access  Private
const buyStock = async (req, res) => {
  const { stockId, quantity } = req.body;

  // Validate input
  if (!stockId || !mongoose.isValidObjectId(stockId)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid stock ID.',
    });
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive whole number.',
    });
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      // Find active stock
      const stock = await Stock.findOne({
        _id: stockId,
        isActive: true,
      }).session(session);

      if (!stock) {
        throw new Error('STOCK_NOT_FOUND');
      }

      // Calculate purchase amount
      const totalAmount = stock.currentPrice * quantity;

      // Deduct money only if balance is sufficient
      const user = await User.findOneAndUpdate(
        {
          _id: req.user._id,
          virtualBalance: { $gte: totalAmount },
        },
        {
          $inc: { virtualBalance: -totalAmount },
        },
        {
          returnDocument: 'after',
          session,
          runValidators: true,
        }
      );

      if (!user) {
        throw new Error('INSUFFICIENT_BALANCE');
      }

      // Find existing holding
      let holding = await Holding.findOne({
        user: req.user._id,
        stock: stock._id,
      }).session(session);

      if (holding) {
        // Calculate new average purchase price
        const oldInvestment =
          holding.quantity * holding.averageBuyPrice;

        const newInvestment = totalAmount + oldInvestment;
        const newQuantity = holding.quantity + quantity;

        holding.averageBuyPrice = newInvestment / newQuantity;
        holding.quantity = newQuantity;

        await holding.save({ session });
      } else {
        // Create a new holding
        const createdHoldings = await Holding.create(
          [
            {
              user: req.user._id,
              stock: stock._id,
              quantity,
              averageBuyPrice: stock.currentPrice,
            },
          ],
          { session }
        );

        holding = createdHoldings[0];
      }

      // Record transaction
      const transactions = await Transaction.create(
        [
          {
            user: req.user._id,
            stock: stock._id,
            type: 'BUY',
            quantity,
            price: stock.currentPrice,
            totalAmount,
          },
        ],
        { session }
      );

      result = {
        stock: {
          symbol: stock.symbol,
          companyName: stock.companyName,
          price: stock.currentPrice,
        },
        quantity: holding.quantity,
        averageBuyPrice: holding.averageBuyPrice,
        totalAmount,
        remainingBalance: user.virtualBalance,
        transaction: transactions[0],
      };
    });

    res.status(201).json({
      success: true,
      message: 'Stock purchased successfully!',
      data: result,
    });
  } catch (error) {
    if (error.message === 'STOCK_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Stock not found or inactive.',
      });
    }

    if (error.message === 'INSUFFICIENT_BALANCE') {
      return res.status(400).json({
        success: false,
        message: 'Insufficient virtual balance.',
      });
    }

    console.error('Buy Stock Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to purchase stock.',
    });
  } finally {
    await session.endSession();
  }
};

// @desc    Sell stocks using virtual trading
// @route   POST /api/trading/sell
// @access  Private
const sellStock = async (req, res) => {
  const { stockId, quantity } = req.body;

  // Validate stock ID
  if (!stockId || !mongoose.isValidObjectId(stockId)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid stock ID.',
    });
  }

  // Validate quantity
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive whole number.',
    });
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      // Find active stock
      const stock = await Stock.findOne({
        _id: stockId,
        isActive: true,
      }).session(session);

      if (!stock) {
        throw new Error('STOCK_NOT_FOUND');
      }

      // Check user's existing holding
      const holding = await Holding.findOne({
        user: req.user._id,
        stock: stock._id,
      }).session(session);

      if (!holding || holding.quantity < quantity) {
        throw new Error('INSUFFICIENT_SHARES');
      }

      // Calculate selling amount
      const totalAmount = stock.currentPrice * quantity;

      // Add virtual money to user's balance
      const user = await User.findByIdAndUpdate(
        req.user._id,
        {
          $inc: { virtualBalance: totalAmount },
        },
        {
          returnDocument: 'after',
          session,
          runValidators: true,
        }
      );

      // Update or remove holding
      const remainingQuantity = holding.quantity - quantity;

      if (remainingQuantity === 0) {
        await Holding.deleteOne(
          { _id: holding._id },
          { session }
        );
      } else {
        holding.quantity = remainingQuantity;
        await holding.save({ session });
      }

      // Record sell transaction
      const transactions = await Transaction.create(
        [
          {
            user: req.user._id,
            stock: stock._id,
            type: 'SELL',
            quantity,
            price: stock.currentPrice,
            totalAmount,
          },
        ],
        { session }
      );

      result = {
        stock: {
          symbol: stock.symbol,
          companyName: stock.companyName,
          price: stock.currentPrice,
        },
        soldQuantity: quantity,
        remainingQuantity,
        totalAmount,
        remainingBalance: user.virtualBalance,
        transaction: transactions[0],
      };
    });

    res.status(200).json({
      success: true,
      message: 'Stock sold successfully!',
      data: result,
    });
  } catch (error) {
    if (error.message === 'STOCK_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Stock not found or inactive.',
      });
    }

    if (error.message === 'INSUFFICIENT_SHARES') {
      return res.status(400).json({
        success: false,
        message: 'You do not have enough shares to sell.',
      });
    }

    console.error('Sell Stock Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to sell stock.',
    });
  } finally {
    await session.endSession();
  }
};

module.exports = { buyStock, sellStock };