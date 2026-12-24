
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold">Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Manage users and monitor the TradeNest platform.
          </p>
        </div>

        <Link to="/admin/stocks" className="btn btn-primary">
          <i className="bi bi-gear me-2"></i>
          Manage Stocks
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted mt-3">Loading admin data...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                  <div className="text-muted mb-2">Registered Users</div>
                  <h2 className="fw-bold text-primary">{users.length}</h2>
                  <i className="bi bi-people fs-2 text-primary"></i>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                  <div className="text-muted mb-2">Active Stocks</div>
                  <h2 className="fw-bold text-success">{activeStocks}</h2>
                  <i className="bi bi-graph-up-arrow fs-2 text-success"></i>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                  <div className="text-muted mb-2">Inactive Stocks</div>
                  <h2 className="fw-bold text-secondary">{inactiveStocks}</h2>
                  <i className="bi bi-pause-circle fs-2 text-secondary"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3">
              <h5 className="fw-bold mb-0">Registered Users</h5>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Virtual Balance</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? (
                    users.map((item) => (
                      <tr key={item._id || item.id}>
                        <td className="fw-semibold">{item.fullName}</td>
                        <td>{item.email}</td>
                        <td>{formatCurrency(item.virtualBalance)}</td>
                        <td>
                          <span className={`badge ${item.role === 'admin' ? 'bg-dark' : 'bg-primary'}`}>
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

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">Stock Overview</h5>
              <Link to="/admin/stocks" className="btn btn-sm btn-outline-primary">
                View All Stocks
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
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
                        <td className="fw-bold">{stock.symbol}</td>
                        <td>{stock.companyName}</td>
                        <td>{stock.sector}</td>
                        <td>{formatCurrency(stock.currentPrice)}</td>
                        <td>
                          <span className={`badge ${stock.isActive ? 'bg-success' : 'bg-secondary'}`}>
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
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
