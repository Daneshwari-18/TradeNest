
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const [usersResponse, stocksResponse] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/stocks'),
        ]);

        setUsers(usersResponse.data.users || []);
        setStocks(stocksResponse.data.stocks || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load admin dashboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const activeStocks = stocks.filter((stock) => stock.isActive).length;
  const inactiveStocks = stocks.length - activeStocks;

  const summaryCards = [
    {
      title: 'Registered Users',
      value: users.length,
      icon: 'bi-people',
      color: 'primary',
      description: 'Total platform accounts',
    },
    {
      title: 'Active Stocks',
      value: activeStocks,
      icon: 'bi-graph-up-arrow',
      color: 'success',
      description: 'Available for trading',
    },
    {
      title: 'Inactive Stocks',
      value: inactiveStocks,
      icon: 'bi-pause-circle',
      color: 'secondary',
      description: 'Currently unavailable',
    },
  ];

  return (
    <div className="pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <div className="text-primary fw-semibold small mb-1">
            ADMINISTRATION
          </div>
          <h2 className="fw-bold mb-1">Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Manage users and monitor the TradeNest platform.
          </p>
        </div>

        <Link to="/admin/stocks" className="btn btn-primary px-4">
          <i className="bi bi-gear me-2"></i>
          Manage Stocks
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted mt-3">Loading admin data...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {summaryCards.map((card) => (
              <div className="col-md-4" key={card.title}>
                <div className="card border-0 shadow-sm h-100 rounded-3">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="text-muted mb-2">{card.title}</p>
                        <h2 className={`fw-bold text-${card.color} mb-1`}>
                          {card.value}
                        </h2>
                        <small className="text-muted">
                          {card.description}
                        </small>
                      </div>

                      <div
                        className={`bg-${card.color} bg-opacity-10 text-${card.color} rounded-3 p-3`}
                      >
                        <i className={`bi ${card.icon} fs-3`}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-header bg-white border-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Registered Users</h5>
                  <small className="text-muted">
                    Users registered on TradeNest
                  </small>
                </div>
                <span className="badge bg-primary rounded-pill">
                  {users.length} Users
                </span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4 py-3">Name</th>
                    <th>Email Address</th>
                    <th>Virtual Balance</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {users.length > 0 ? (
                    users.map((item) => (
                      <tr key={item._id || item.id}>
                        <td className="ps-4 fw-semibold">
                          {item.fullName}
                        </td>
                        <td>{item.email}</td>
                        <td className="fw-semibold">
                          {formatCurrency(item.virtualBalance)}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              item.role === 'admin'
                                ? 'bg-dark'
                                : 'bg-primary'
                            }`}
                          >
                            {item.role}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-4">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-header bg-white border-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Stock Overview</h5>
                  <small className="text-muted">
                    Recently listed platform stocks
                  </small>
                </div>

                <Link
                  to="/admin/stocks"
                  className="btn btn-sm btn-outline-primary"
                >
                  View All Stocks
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4 py-3">Symbol</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Current Price</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {stocks.length > 0 ? (
                    stocks.slice(0, 5).map((stock) => (
                      <tr key={stock._id}>
                        <td className="ps-4 fw-bold text-primary">
                          {stock.symbol}
                        </td>
                        <td>{stock.companyName}</td>
                        <td>{stock.sector}</td>
                        <td className="fw-semibold">
                          {formatCurrency(stock.currentPrice)}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              stock.isActive
                                ? 'bg-success'
                                : 'bg-secondary'
                            }`}
                          >
                            {stock.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No stocks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="alert alert-info border-0 mt-4 mb-0">
            <i className="bi bi-info-circle me-2"></i>
            TradeNest is a virtual stock trading platform. All balances and
            transactions use simulated money.
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
