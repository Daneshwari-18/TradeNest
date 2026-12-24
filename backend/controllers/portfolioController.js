
const Holding = require('../models/Holding');

const getPortfolio = async (req, res) => {
  try {
    const holdings = await Holding.find({ user: req.user._id })
      .populate('stock', 'symbol companyName currentPrice sector')
      .sort({ createdAt: -1 });

    const portfolioHoldings = holdings
      .filter((holding) => holding.stock)
      .map((holding) => {
        const investedValue =
          holding.quantity * holding.averageBuyPrice;

        const currentValue =
          holding.quantity * holding.stock.currentPrice;

        const profitLoss = currentValue - investedValue;

        const profitLossPercentage =
          investedValue > 0
            ? (profitLoss / investedValue) * 100
            : 0;

        return {
          stock: holding.stock,
          quantity: holding.quantity,
          averageBuyPrice: holding.averageBuyPrice,
          currentPrice: holding.stock.currentPrice,
          investedValue: Number(investedValue.toFixed(2)),
          currentValue: Number(currentValue.toFixed(2)),
          profitLoss: Number(profitLoss.toFixed(2)),
          profitLossPercentage: Number(
            profitLossPercentage.toFixed(2)
          ),
        };
      });

    const totalInvested = portfolioHoldings.reduce(
      (total, holding) => total + holding.investedValue,
      0
    );

    const totalCurrentValue = portfolioHoldings.reduce(
      (total, holding) => total + holding.currentValue,
      0
    );

    const totalProfitLoss = totalCurrentValue - totalInvested;

    const totalProfitLossPercentage =
      totalInvested > 0
        ? (totalProfitLoss / totalInvested) * 100
        : 0;

    return res.status(200).json({
      success: true,
      portfolio: {
        holdings: portfolioHoldings,
        summary: {
          totalStocks: portfolioHoldings.length,
          totalInvested: Number(totalInvested.toFixed(2)),
          totalCurrentValue: Number(totalCurrentValue.toFixed(2)),
          totalProfitLoss: Number(totalProfitLoss.toFixed(2)),
          totalProfitLossPercentage: Number(
            totalProfitLossPercentage.toFixed(2)
          ),
        },
      },
    });
  } catch (error) {
    console.error('Get portfolio error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio.',
    });
  }
};

module.exports = { getPortfolio };
