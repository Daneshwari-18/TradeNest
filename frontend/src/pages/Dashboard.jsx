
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

        // Extract portfolio data from the correct nested response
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

  return (
    <div className="dashboard-page">
      <div>
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <h2 className="dashboard-title">Dashboard</h2>
            <p className="dashboard-subtitle">
              Your virtual trading overview
            </p>
          </div>

          <Link to="/stocks" className="btn btn-primary">
            <i className="bi bi-search me-2"></i>
            Explore Stocks
          </Link>
        </div>

        {error && (
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="text-muted mt-3">
              Loading your dashboard...
            </p>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="row g-3 mb-4">

              {/* Virtual Balance */}
              <div className="col-md-6 col-xl-3">
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-label">
                    Virtual Balance
                  </div>

                  <h4 className="dashboard-stat-value">
                    {formatCurrency(user?.virtualBalance)}
                  </h4>

                  <div className="dashboard-stat-icon">
                    <i className="bi bi-wallet2"></i>
                  </div>
                </div>
              </div>

              {/* Portfolio Value */}
              <div className="col-md-6 col-xl-3">
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-label">
                    Portfolio Value
                  </div>

                  <h4 className="dashboard-stat-value">
                    {formatCurrency(
                      portfolio?.summary?.totalCurrentValue
                    )}
                  </h4>

                  <div className="dashboard-stat-icon">
                    <i className="bi bi-pie-chart"></i>
                  </div>
                </div>
              </div>

              {/* Total Invested */}
              <div className="col-md-6 col-xl-3">
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-label">
                    Total Invested
                  </div>

                  <h4 className="dashboard-stat-value">
                    {formatCurrency(
                      portfolio?.summary?.totalInvested
                    )}
                  </h4>

                  <div className="dashboard-stat-icon">
                    <i className="bi bi-currency-rupee"></i>
                  </div>
                </div>
              </div>

              {/* Total Profit / Loss */}
              <div className="col-md-6 col-xl-3">
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-label">
                    Total Profit / Loss
                  </div>

                  <h4
                    className={`dashboard-stat-value ${
                      profitLoss >= 0
                        ? 'text-success'
                        : 'text-danger'
                    }`}
                  >
                    {formatCurrency(profitLoss)}
                  </h4>

                  <div className="dashboard-stat-icon">
                    <i className="bi bi-graph-up-arrow"></i>
                  </div>
                </div>
              </div>

            </div>

            {/* Stocks and Transactions */}
            <div className="row g-4">

              {/* Available Stocks */}
              <div className="col-lg-7">
                <div className="dashboard-section-card">
                  <div className="dashboard-section-header">
                    <h5 className="dashboard-section-title">
                      Available Stocks
                    </h5>

                    <Link to="/stocks" className="text-decoration-none">
                      View All
                    </Link>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Stock</th>
                          <th>Sector</th>
                          <th>Price</th>
                        </tr>
                      </thead>

                      <tbody>
                        {stocks.length > 0 ? (
                          stocks.slice(0, 5).map((stock) => (
                            <tr key={stock._id}>
                              <td>
                                <div className="fw-semibold">
                                  {stock.symbol}
                                </div>

                                <small className="text-muted">
                                  {stock.companyName}
                                </small>
                              </td>

                              <td>{stock.sector}</td>

                              <td className="fw-semibold">
                                {formatCurrency(stock.currentPrice)}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="3"
                              className="text-center text-muted py-4"
                            >
                              No stocks available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="col-lg-5">
                <div className="dashboard-section-card">
                  <div className="dashboard-section-header">
                    <h5 className="dashboard-section-title">
                      Recent Transactions
                    </h5>
                  </div>

                  <div className="p-3">
                    {transactions.length > 0 ? (
                      transactions.map((transaction) => (
                        <div
                          key={transaction._id || transaction.id}
                          className="d-flex justify-content-between align-items-center border-bottom py-3"
                        >
                          <div>
                            <div className="fw-semibold">
                              {transaction.stock?.symbol || 'Stock'}
                            </div>

                            <small className="text-muted">
                              {new Date(
                                transaction.createdAt
                              ).toLocaleDateString('en-IN')}
                            </small>
                          </div>

                          <div className="text-end">
                            <span
                              className={`badge ${
                                transaction.type === 'BUY'
                                  ? 'bg-success'
                                  : 'bg-danger'
                              }`}
                            >
                              {transaction.type}
                            </span>

                            <div className="small fw-semibold mt-1">
                              {formatCurrency(transaction.totalAmount)}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted text-center py-4 mb-0">
                        No transactions yet.
                      </p>
                    )}

                    <Link
                      to="/transactions"
                      className="btn btn-outline-primary btn-sm w-100 mt-3"
                    >
                      View Transaction History
                    </Link>
                  </div>
                </div>
              </div>

            </div>

            {/* Educational Disclaimer */}
            <div className="alert alert-info border-0 mt-4 mb-0">
              <i className="bi bi-info-circle me-2"></i>
              TradeNest uses virtual money and sample stock prices for
              educational practice. No real trades are executed.
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
