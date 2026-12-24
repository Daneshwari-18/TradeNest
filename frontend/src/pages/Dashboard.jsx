
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Dashboard() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [portfolio, setPortfolio] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [updatedUser, portfolioResponse, stocksResponse, transactionsResponse] =
        await Promise.all([
            refreshUser(),
            api.get('/portfolio'),
            api.get('/stocks'),
            api.get('/transactions'),
        ]);

        setPortfolio(portfolioResponse.data);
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
    }).format(amount || 0);

  const profitLoss = portfolio?.summary?.totalProfitLoss || 0;

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold fs-4" to="/dashboard">
            <i className="bi bi-graph-up-arrow me-2"></i>
            TradeNest
          </Link>

          <div className="d-flex align-items-center gap-3">
            <span className="text-white d-none d-sm-inline">
              Welcome, {user?.fullName}
            </span>
            <button
              className="btn btn-outline-light btn-sm"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Dashboard</h2>
            <p className="text-muted mb-0">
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
            <p className="text-muted mt-3">Loading your dashboard...</p>
          </div>
        ) : (
          <>
            <div className="row g-3 mb-4">
              <div className="col-md-6 col-xl-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="text-muted small mb-2">
                      Virtual Balance
                    </div>
                    <h4 className="fw-bold text-primary">
                      {formatCurrency(user?.virtualBalance)}
                    </h4>
                    <i className="bi bi-wallet2 text-primary fs-3"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-6 col-xl-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="text-muted small mb-2">
                      Portfolio Value
                    </div>
                    <h4 className="fw-bold">
                      {formatCurrency(portfolio?.summary?.totalCurrentValue)}
                    </h4>
                    <i className="bi bi-pie-chart text-primary fs-3"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-6 col-xl-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="text-muted small mb-2">
                      Total Invested
                    </div>
                    <h4 className="fw-bold">
                      {formatCurrency(portfolio?.summary?.totalInvested)}
                    </h4>
                    <i className="bi bi-currency-rupee text-primary fs-3"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-6 col-xl-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="text-muted small mb-2">
                      Total Profit / Loss
                    </div>
                    <h4 className={`fw-bold ${profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                      {formatCurrency(profitLoss)}
                    </h4>
                    <i className="bi bi-graph-up-arrow text-success fs-3"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-4">
              <div className="col-lg-7">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3 d-flex justify-content-between">
                    <h5 className="fw-bold mb-0">Available Stocks</h5>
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
                                <div className="fw-semibold">{stock.symbol}</div>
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
                            <td colSpan="3" className="text-center text-muted py-4">
                              No stocks available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white py-3">
                    <h5 className="fw-bold mb-0">Recent Transactions</h5>
                  </div>

                  <div className="card-body">
                    {transactions.length > 0 ? (
                      transactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="d-flex justify-content-between align-items-center border-bottom py-3"
                        >
                          <div>
                            <div className="fw-semibold">
                              {transaction.stock?.symbol || 'Stock'}
                            </div>
                            <small className="text-muted">
                              {new Date(transaction.createdAt).toLocaleDateString('en-IN')}
                            </small>
                          </div>
                          <div className="text-end">
                            <span className={`badge ${transaction.type === 'BUY' ? 'bg-success' : 'bg-danger'}`}>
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

            <div className="alert alert-info border-0 mt-4 mb-0">
              <i className="bi bi-info-circle me-2"></i>
              TradeNest uses virtual money and sample stock prices for
              educational practice. No real trades are executed.
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
