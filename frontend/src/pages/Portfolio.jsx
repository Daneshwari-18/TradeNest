
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Portfolio.css';

function Portfolio() {
  const [portfolio, setPortfolio] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const response = await api.get('/portfolio');

        setPortfolio(response.data.portfolio?.holdings || []);
        setSummary(response.data.portfolio?.summary || {});
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load portfolio.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, []);

  const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const profitLoss = Number(summary.totalProfitLoss || 0);
  const isProfit = profitLoss >= 0;
  const profitPercentage = Number(
    summary.totalProfitLossPercentage || 0
  );

  return (
    <div className="portfolio-page">

      {/* Page Header */}
      <div className="portfolio-header">
        <div>
          <div className="portfolio-eyebrow">
            <i className="bi bi-pie-chart-fill"></i>
            INVESTMENT OVERVIEW
          </div>

          <h1 className="portfolio-title">My Portfolio</h1>

          <p className="portfolio-subtitle">
            Track your virtual investments and monitor your performance.
          </p>
        </div>

        <Link to="/stocks" className="portfolio-explore-btn">
          <i className="bi bi-plus-lg"></i>
          Explore Stocks
        </Link>
      </div>

      {error && (
        <div className="portfolio-error" role="alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="portfolio-loading">
          <div className="spinner-border" role="status"></div>
          <p>Loading your portfolio...</p>
        </div>
      ) : (
        <>
          {/* Portfolio Summary */}
          <div className="portfolio-summary-heading">
            <div>
              <h3>Portfolio Summary</h3>
              <p>Your investment performance at a glance</p>
            </div>

            <span className="portfolio-live-label">
              <span></span>
              YOUR OVERVIEW
            </span>
          </div>

          <div className="portfolio-summary-grid">

            {/* Total Invested */}
            <div className="portfolio-summary-card">
              <div className="portfolio-card-top">
                <span className="portfolio-card-label">Total Invested</span>

                <div className="portfolio-icon portfolio-icon-blue">
                  <i className="bi bi-wallet2"></i>
                </div>
              </div>

              <h3>{formatCurrency(summary.totalInvested)}</h3>

              <p>Amount invested in holdings</p>

              <div className="portfolio-card-bottom">
                <i className="bi bi-shield-check"></i>
                Virtual capital
              </div>
            </div>

            {/* Current Value */}
            <div className="portfolio-summary-card">
              <div className="portfolio-card-top">
                <span className="portfolio-card-label">Current Value</span>

                <div className="portfolio-icon portfolio-icon-purple">
                  <i className="bi bi-graph-up-arrow"></i>
                </div>
              </div>

              <h3>{formatCurrency(summary.totalCurrentValue)}</h3>

              <p>Present value of your holdings</p>

              <div className="portfolio-card-bottom">
                <i className="bi bi-bar-chart-line"></i>
                Portfolio valuation
              </div>
            </div>

            {/* Profit / Loss */}
            <div className="portfolio-summary-card portfolio-performance-card">
              <div className="portfolio-card-top">
                <span className="portfolio-card-label">Total Profit / Loss</span>

                <div className={`portfolio-icon ${isProfit ? 'portfolio-icon-green' : 'portfolio-icon-red'}`}>
                  <i className={`bi ${isProfit ? 'bi-trending-up' : 'bi-trending-down'}`}></i>
                </div>
              </div>

              <h3 className={isProfit ? 'portfolio-profit' : 'portfolio-loss'}>
                {formatCurrency(profitLoss)}
              </h3>

              <span className={`portfolio-percentage ${isProfit ? 'portfolio-profit' : 'portfolio-loss'}`}>
                <i className={`bi ${isProfit ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`}></i>
                {profitPercentage.toFixed(2)}%
              </span>

              <div className="portfolio-card-bottom">
                <i className="bi bi-activity"></i>
                Overall performance
              </div>
            </div>

          </div>

          {/* Holdings */}
          {portfolio.length === 0 ? (
            <div className="portfolio-empty-card">
              <div className="portfolio-empty-icon">
                <i className="bi bi-pie-chart"></i>
              </div>

              <span className="portfolio-empty-eyebrow">
                START YOUR JOURNEY
              </span>

              <h4>Your portfolio is empty</h4>

              <p>
                You haven't purchased any virtual stocks yet.
                Explore available stocks and start building your portfolio.
              </p>

              <Link to="/stocks" className="portfolio-explore-btn">
                <i className="bi bi-search"></i>
                Browse Stocks
              </Link>
            </div>
          ) : (
            <div className="portfolio-holdings-card">

              <div className="portfolio-section-header">
                <div>
                  <div className="portfolio-eyebrow">
                    <i className="bi bi-briefcase-fill"></i>
                    INVESTMENT DETAILS
                  </div>

                  <h3>Your Holdings</h3>

                  <p>Overview of your virtual stock investments</p>
                </div>

                <span className="portfolio-holdings-count">
                  <i className="bi bi-stack"></i>
                  {portfolio.length} {portfolio.length === 1 ? 'Stock' : 'Stocks'}
                </span>
              </div>

              <div className="table-responsive">
                <table className="table portfolio-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Company</th>
                      <th>Quantity</th>
                      <th>Average Buy Price</th>
                      <th>Current Price</th>
                      <th>Invested Value</th>
                      <th>Current Value</th>
                      <th>Profit / Loss</th>
                    </tr>
                  </thead>

                  <tbody>
                    {portfolio.map((holding) => {
                      const holdingProfit = Number(holding.profitLoss || 0);
                      const holdingIsProfit = holdingProfit >= 0;

                      return (
                        <tr key={holding._id || holding.stock?._id}>
                          <td>
                            <span className="portfolio-stock-symbol">
                              {holding.stock?.symbol}
                            </span>
                          </td>

                          <td>
                            <span className="portfolio-company-name">
                              {holding.stock?.companyName}
                            </span>
                          </td>

                          <td>
                            <span className="portfolio-quantity">
                              {holding.quantity}
                            </span>
                          </td>

                          <td>{formatCurrency(holding.averageBuyPrice)}</td>

                          <td className="portfolio-current-price">
                            {formatCurrency(holding.stock?.currentPrice)}
                          </td>

                          <td>{formatCurrency(holding.investedValue)}</td>

                          <td className="portfolio-current-price">
                            {formatCurrency(holding.currentValue)}
                          </td>

                          <td>
                            <span className={`portfolio-pl-badge ${holdingIsProfit ? 'portfolio-pl-positive' : 'portfolio-pl-negative'}`}>
                              <i className={`bi ${holdingIsProfit ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`}></i>
                              {formatCurrency(Math.abs(holdingProfit))}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="portfolio-table-footer">
                <i className="bi bi-info-circle-fill"></i>
                All holdings represent virtual investments for educational practice.
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
}

export default Portfolio;
