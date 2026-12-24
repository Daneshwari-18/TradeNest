
const Transaction = require('../models/Transaction');

const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    })
      .populate('stock', 'symbol companyName')
      .sort({ createdAt: -1 });

    const transactionHistory = transactions
      .filter((transaction) => transaction.stock)
      .map((transaction) => ({
        id: transaction._id,
        stock: transaction.stock,
        type: transaction.type,
        quantity: transaction.quantity,
        price: transaction.price,
        totalAmount: transaction.totalAmount,
        createdAt: transaction.createdAt,
      }));

    return res.status(200).json({
      success: true,
      totalTransactions: transactionHistory.length,
      transactions: transactionHistory,
    });
  } catch (error) {
    console.error('Get transactions error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction history.',
    });
  }
};

module.exports = { getTransactions };
