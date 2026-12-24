
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const { user, refreshUser } = useAuth();

  const [portfolio, setPortfolio] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [, portfolioResponse, stocksResponse, transactionsResponse] =
          await Promise.all([
            refreshUser(),
            api.get('/portfolio'),
            api.get('/stocks'),
            api.get('/transactions'),
          ]);

        setPortfolio(portfolioResponse.data.portfolio || null);
        setStocks(stocksResponse.data.stocks || []);
        setTransactions(
          transactionsResponse.data.transactions?.slice(0, 5) || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const profitLoss = Number(
    portfolio?.summary?.totalProfitLoss || 0
  );

  const stats = [
    {
      label: 'Virtual Balance',
      value: formatCurrency(user?.virtualBalance),
      icon: 'bi-wallet2',
      variant: 'blue',
      note: 'Available to trade',
    },
    {
      label: 'Portfolio Value',
      value: formatCurrency(portfolio?.summary?.totalCurrentValue),
      icon: 'bi-pie-chart',
      variant: 'purple',
      note: 'Current holdings value',
    },
    {
      label: 'Total Invested',
      value: formatCurrency(portfolio?.summary?.totalInvested),
      icon: 'bi-currency-rupee',
      variant: 'cyan',
      note: 'Capital deployed',
    },
    {
      label: 'Total Profit / Loss',
      value: formatCurrency(profitLoss),
      icon: 'bi-graph-up-arrow',
      variant: profitLoss >= 0 ? 'green' : 'red',
      note: profitLoss >= 0 ? 'Overall gain' : 'Overall loss',
      positive: profitLoss >= 0,
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            <span className="dashboard-eyebrow-dot"></span>
            YOUR TRADING SPACE
          </span>
          <h1 className="dashboard-title">
            Welcome back{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
          </h1>
          <p className="dashboard-subtitle">
            Here's an overview of your virtual trading activity.
          </p>
        </div>

        <Link to="/stocks" className="dashboard-primary-btn">
          <i className="bi bi-search"></i>
          Explore Stocks
          <i className="bi bi-arrow-up-right"></i>
        </Link>
      </div>

      {error && (
        <div className="dashboard-error" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="dashboard-loading">
          <div className="spinner-border text-primary" role="status"></div>
          <p>Preparing your trading overview...</p>
        </div>
      ) : (
        <>
          <div className="dashboard-section-heading">
            <div>
              <h2>Portfolio Overview</h2>
              <p>Your virtual investment summary</p>
            </div>
            <span className="dashboard-live-label">
              <span></span> ACCOUNT SUMMARY
            </span>
          </div>

          <div className="dashboard-stat-grid">
            {stats.map((stat) => (
              <div
                className={`dashboard-stat-card ${stat.variant}`}
                key={stat.label}
              >
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-label">{stat.label}</span>
                  <span className="dashboard-stat-icon">
                    <i className={`bi ${stat.icon}`}></i>
                  </span>
                </div>

                <h3 className={stat.positive === false ? 'negative-value' : ''}>
                  {stat.value}
                </h3>

                <div className="dashboard-stat-note">
                  <i className="bi bi-dot"></i>
                  {stat.note}
                </div>
              </div>
            ))}
          </div>

          <div className="dashboard-content-grid">
            <section className="dashboard-section-card dashboard-stocks-panel">
              <div className="dashboard-section-header">
                <div>
                  <span className="dashboard-panel-eyebrow">MARKET EXPLORER</span>
                  <h2>Available Stocks</h2>
                  <p>Discover stocks available for virtual trading.</p>
                </div>
                <Link to="/stocks" className="dashboard-view-link">
                  View All <i className="bi bi-arrow-up-right"></i>
                </Link>
              </div>

              <div className="table-responsive">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>STOCK</th>
                      <th>SECTOR</th>
                      <th className="text-end">CURRENT PRICE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stocks.length > 0 ? (
                      stocks.slice(0, 5).map((stock) => (
                        <tr key={stock._id}>
                          <td>
                            <div className="dashboard-stock-cell">
                              <span className="dashboard-stock-symbol">
                                {stock.symbol?.slice(0, 2)}
                              </span>
                              <div>
                                <strong>{stock.symbol}</strong>
                                <span>{stock.companyName}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="dashboard-sector">
                              {stock.sector}
                            </span>
                          </td>
                          <td className="text-end dashboard-price">
                            {formatCurrency(stock.currentPrice)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="dashboard-empty">
                          <i className="bi bi-inbox"></i>
                          No stocks available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="dashboard-panel-footer">
                <span>
                  <i className="bi bi-bar-chart-line"></i>
                  Showing {Math.min(stocks.length, 5)} of {stocks.length} stocks
                </span>
                <Link to="/stocks">Explore market <i className="bi bi-arrow-right"></i></Link>
              </div>
            </section>

            <section className="dashboard-section-card dashboard-transactions-panel">
              <div className="dashboard-section-header">
                <div>
                  <span className="dashboard-panel-eyebrow">ACCOUNT ACTIVITY</span>
                  <h2>Recent Transactions</h2>
                  <p>Your latest virtual trades.</p>
                </div>
                <span className="dashboard-activity-icon">
                  <i className="bi bi-arrow-left-right"></i>
                </span>
              </div>

              <div className="dashboard-transaction-list">
                {transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <div
                      key={transaction._id || transaction.id}
                      className="dashboard-transaction"
                    >
                      <div className={`dashboard-transaction-icon ${transaction.type === 'BUY' ? 'buy' : 'sell'}`}>
                        <i className={`bi ${transaction.type === 'BUY' ? 'bi-arrow-down-left' : 'bi-arrow-up-right'}`}></i>
                      </div>

                      <div className="dashboard-transaction-info">
                        <strong>{transaction.stock?.symbol || 'Stock'}</strong>
                        <span>
                          {new Date(transaction.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>

                      <div className="dashboard-transaction-amount">
                        <span className={`dashboard-trade-badge ${transaction.type === 'BUY' ? 'buy' : 'sell'}`}>
                          {transaction.type}
                        </span>
                        <strong>{formatCurrency(transaction.totalAmount)}</strong>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="dashboard-transaction-empty">
                    <i className="bi bi-receipt"></i>
                    <strong>No transactions yet</strong>
                    <span>Your virtual trades will appear here.</span>
                  </div>
                )}
              </div>

              <Link to="/transactions" className="dashboard-history-btn">
                View Transaction History
                <i className="bi bi-arrow-right"></i>
              </Link>
            </section>
          </div>

          <div className="dashboard-disclaimer">
            <span className="dashboard-disclaimer-icon">
              <i className="bi bi-info-circle"></i>
            </span>
            <div>
              <strong>Educational Trading Environment</strong>
              <p>
                TradeNest uses virtual money and sample stock prices for
                educational practice. No real trades are executed.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
