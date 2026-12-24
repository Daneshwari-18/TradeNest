
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './AdminDashboard.css';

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
      color: 'blue',
      description: 'Total platform accounts',
    },
    {
      title: 'Active Stocks',
      value: activeStocks,
      icon: 'bi-graph-up-arrow',
      color: 'green',
      description: 'Available for trading',
    },
    {
      title: 'Inactive Stocks',
      value: inactiveStocks,
      icon: 'bi-pause-circle',
      color: 'purple',
      description: 'Currently unavailable',
    },
  ];

  return (
    <div className="admin-dashboard">

      {/* Page heading */}
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">
            <span className="admin-eyebrow-dot"></span>
            ADMINISTRATION
          </div>

          <h1>Admin Dashboard</h1>

          <p>
            Manage users and monitor the TradeNest platform.
          </p>
        </div>

        <Link to="/admin/stocks" className="admin-primary-btn">
          <i className="bi bi-gear-fill"></i>
          Manage Stocks
          <i className="bi bi-arrow-up-right"></i>
        </Link>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="admin-loading">
          <div className="spinner-border text-primary" role="status"></div>
          <p>Loading admin data...</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="admin-summary-grid">
            {summaryCards.map((card, index) => (
              <div
                className={`admin-summary-card ${card.color}`}
                key={card.title}
              >
                <div className="admin-summary-top">
                  <div className="admin-summary-icon">
                    <i className={`bi ${card.icon}`}></i>
                  </div>

                  <span className="admin-card-number">
                    0{index + 1}
                  </span>
                </div>

                <div className="admin-summary-value">
                  {card.value}
                </div>

                <h3>{card.title}</h3>

                <p>{card.description}</p>
              </div>
            ))}
          </div>

          {/* Registered users */}
          <section className="admin-panel">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <div className="admin-panel-icon blue-icon">
                  <i className="bi bi-people-fill"></i>
                </div>

                <div>
                  <h2>Registered Users</h2>
                  <p>Users registered on TradeNest</p>
                </div>
              </div>

              <span className="admin-count-badge">
                {users.length} Users
              </span>
            </div>

            <div className="table-responsive">
              <table className="table admin-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email Address</th>
                    <th>Virtual Balance</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {users.length > 0 ? (
                    users.map((item) => (
                      <tr key={item._id || item.id}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-user-avatar">
                              {item.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </div>

                            <span>{item.fullName}</span>
                          </div>
                        </td>

                        <td className="admin-secondary-cell">
                          {item.email}
                        </td>

                        <td className="admin-money-cell">
                          {formatCurrency(item.virtualBalance)}
                        </td>

                        <td>
                          <span
                            className={`admin-role-badge ${
                              item.role === 'admin' ? 'admin-role' : 'user-role'
                            }`}
                          >
                            <i className="bi bi-circle-fill"></i>
                            {item.role}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="admin-empty">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Stock overview */}
          <section className="admin-panel">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <div className="admin-panel-icon green-icon">
                  <i className="bi bi-graph-up-arrow"></i>
                </div>

                <div>
                  <h2>Stock Overview</h2>
                  <p>Recently listed platform stocks</p>
                </div>
              </div>

              <Link to="/admin/stocks" className="admin-outline-btn">
                View All Stocks
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table admin-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Symbol</th>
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
                        <td>
                          <span className="admin-stock-symbol">
                            {stock.symbol}
                          </span>
                        </td>

                        <td className="admin-company-cell">
                          {stock.companyName}
                        </td>

                        <td className="admin-secondary-cell">
                          {stock.sector}
                        </td>

                        <td className="admin-money-cell">
                          {formatCurrency(stock.currentPrice)}
                        </td>

                        <td>
                          <span
                            className={`admin-status-badge ${
                              stock.isActive ? 'status-active' : 'status-inactive'
                            }`}
                          >
                            <i className="bi bi-circle-fill"></i>
                            {stock.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="admin-empty">
                        No stocks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Platform information */}
          <div className="admin-info-banner">
            <div className="admin-info-icon">
              <i className="bi bi-shield-check"></i>
            </div>

            <div>
              <h3>TradeNest Virtual Trading Environment</h3>
              <p>
                All balances and transactions use simulated money.
                No real financial transactions take place.
              </p>
            </div>

            <span className="admin-demo-tag">DEMO PLATFORM</span>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
