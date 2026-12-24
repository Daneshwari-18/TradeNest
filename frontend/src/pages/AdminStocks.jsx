
import { useEffect, useState } from 'react';
import api from '../services/api';
import './AdminStocks.css';

function AdminStocks() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingStock, setEditingStock] = useState(null);

  const initialForm = {
    symbol: '',
    companyName: '',
    currentPrice: '',
    previousClose: '',
    sector: '',
    description: '',
  };

  const [formData, setFormData] = useState(initialForm);

  const loadStocks = async () => {
    try {
      setError('');
      const response = await api.get('/admin/stocks');
      setStocks(response.data.stocks || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load stocks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStocks();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingStock(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    const payload = {
      ...formData,
      currentPrice: Number(formData.currentPrice),
      previousClose: Number(formData.previousClose),
    };

    try {
      if (editingStock) {
        await api.put(`/admin/stocks/${editingStock._id}`, payload);
        setMessage('Stock updated successfully.');
      } else {
        await api.post('/admin/stocks', payload);
        setMessage('New stock added successfully.');
      }

      resetForm();
      await loadStocks();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save stock.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (stock) => {
    setEditingStock(stock);

    setFormData({
      symbol: stock.symbol || '',
      companyName: stock.companyName || '',
      currentPrice: stock.currentPrice ?? '',
      previousClose: stock.previousClose ?? '',
      sector: stock.sector || '',
      description: stock.description || '',
    });

    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (stock) => {
    const action = stock.isActive ? 'deactivate' : 'activate';

    if (!window.confirm(`Are you sure you want to ${action} ${stock.symbol}?`)) {
      return;
    }

    setError('');
    setMessage('');

    try {
      await api.patch(`/admin/stocks/${stock._id}/status`, {
        isActive: !stock.isActive,
      });

      setMessage(`${stock.symbol} ${action}d successfully.`);
      await loadStocks();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update stock status.'
      );
    }
  };

  const activeCount = stocks.filter((stock) => stock.isActive).length;
  const inactiveCount = stocks.length - activeCount;

  return (
    <div className="admin-stocks">
      <div className="admin-stocks-heading">
        <div>
          <div className="admin-stocks-eyebrow">
            <span className="admin-stocks-dot"></span>
            ADMINISTRATION
          </div>
          <h1>Stock Management</h1>
          <p>Add, edit, activate and deactivate stocks on TradeNest.</p>
        </div>

        <div className="admin-stocks-control">
          <i className="bi bi-graph-up"></i>
          Stock Control
        </div>
      </div>

      {error && (
        <div className="admin-stocks-alert error" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {message && (
        <div className="admin-stocks-alert success" role="alert">
          <i className="bi bi-check-circle"></i>
          {message}
        </div>
      )}

      <div className="admin-stock-stats">
        <div className="admin-stock-stat blue">
          <div className="admin-stock-stat-top">
            <span>Total Stocks</span>
            <div className="admin-stock-stat-icon">
              <i className="bi bi-bar-chart-line"></i>
            </div>
          </div>
          <div className="admin-stock-stat-value">{stocks.length}</div>
          <small>Listed stocks</small>
        </div>

        <div className="admin-stock-stat green">
          <div className="admin-stock-stat-top">
            <span>Active Stocks</span>
            <div className="admin-stock-stat-icon">
              <i className="bi bi-check-circle"></i>
            </div>
          </div>
          <div className="admin-stock-stat-value">{activeCount}</div>
          <small>Available for trading</small>
        </div>

        <div className="admin-stock-stat red">
          <div className="admin-stock-stat-top">
            <span>Inactive Stocks</span>
            <div className="admin-stock-stat-icon">
              <i className="bi bi-pause-circle"></i>
            </div>
          </div>
          <div className="admin-stock-stat-value">{inactiveCount}</div>
          <small>Unavailable for trading</small>
        </div>
      </div>

      <div className="admin-stocks-panel">
        <div className="admin-stocks-panel-header">
          <div className="admin-stocks-panel-title">
            <div className="admin-stocks-panel-icon">
              <i className={`bi ${editingStock ? 'bi-pencil-square' : 'bi-plus-circle'}`}></i>
            </div>
            <div>
              <h2>{editingStock ? 'Edit Stock Details' : 'Add New Stock'}</h2>
              <p>
                {editingStock
                  ? 'Update the selected stock information.'
                  : 'Enter the details below to list a new stock.'}
              </p>
            </div>
          </div>
          {editingStock && (
            <span className="admin-edit-tag">EDITING</span>
          )}
        </div>

        <div className="admin-stocks-form-body">
          <form onSubmit={handleSubmit}>
            <div className="admin-stock-form-grid">
              <div className="admin-stock-field">
                <label htmlFor="symbol">Stock Symbol</label>
                <input
                  id="symbol"
                  className="form-control"
                  name="symbol"
                  value={formData.symbol}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingStock)}
                  placeholder="e.g. TCS"
                />
              </div>

              <div className="admin-stock-field wide">
                <label htmlFor="companyName">Company Name</label>
                <input
                  id="companyName"
                  className="form-control"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  placeholder="Enter company name"
                />
              </div>

              <div className="admin-stock-field">
                <label htmlFor="currentPrice">Current Price (₹)</label>
                <input
                  id="currentPrice"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-control"
                  name="currentPrice"
                  value={formData.currentPrice}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-stock-field">
                <label htmlFor="previousClose">Previous Close (₹)</label>
                <input
                  id="previousClose"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-control"
                  name="previousClose"
                  value={formData.previousClose}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-stock-field">
                <label htmlFor="sector">Sector</label>
                <input
                  id="sector"
                  className="form-control"
                  name="sector"
                  value={formData.sector}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Technology"
                />
              </div>

              <div className="admin-stock-field full">
                <label htmlFor="description">Company Description</label>
                <textarea
                  id="description"
                  className="form-control"
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter a short company description"
                />
              </div>
            </div>

            <div className="admin-stock-form-actions">
              <button
                type="submit"
                className="admin-stock-submit"
                disabled={saving}
              >
                <i className={`bi ${saving ? 'bi-hourglass-split' : editingStock ? 'bi-check-lg' : 'bi-plus-lg'}`}></i>
                {saving
                  ? 'Saving...'
                  : editingStock
                    ? 'Update Stock'
                    : 'Add Stock'}
              </button>

              {editingStock && (
                <button
                  type="button"
                  className="admin-stock-cancel"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="admin-stocks-panel admin-stock-list-panel">
        <div className="admin-stocks-panel-header">
          <div className="admin-stocks-panel-title">
            <div className="admin-stocks-panel-icon list-icon">
              <i className="bi bi-list-ul"></i>
            </div>
            <div>
              <h2>All Stocks</h2>
              <p>Manage listed stocks and their availability.</p>
            </div>
          </div>
          <span className="admin-stock-record-count">
            {stocks.length} Records
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 admin-stock-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Current Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-stock-empty">
                    <span className="spinner-border spinner-border-sm text-primary me-2"></span>
                    Loading stocks...
                  </td>
                </tr>
              ) : stocks.length > 0 ? (
                stocks.map((stock) => (
                  <tr key={stock._id}>
                    <td>
                      <span className="admin-stock-symbol">{stock.symbol}</span>
                    </td>
                    <td className="admin-stock-company">{stock.companyName}</td>
                    <td className="admin-stock-sector">{stock.sector}</td>
                    <td className="admin-stock-price">
                      {formatCurrency(stock.currentPrice)}
                    </td>
                    <td>
                      <span
                        className={`admin-stock-status ${
                          stock.isActive ? 'active' : 'inactive'
                        }`}
                      >
                        <i className={`bi ${stock.isActive ? 'bi-check-circle' : 'bi-pause-circle'}`}></i>
                        {stock.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-stock-actions">
                        <button
                          type="button"
                          className="admin-stock-edit-btn"
                          onClick={() => handleEdit(stock)}
                          title="Edit stock"
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className={`admin-stock-status-btn ${
                            stock.isActive ? 'deactivate' : 'activate'
                          }`}
                          onClick={() => handleStatusChange(stock)}
                        >
                          <i className={`bi ${stock.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                          {stock.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="admin-stock-empty">
                    <i className="bi bi-inbox"></i>
                    <span>No stocks found.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-stock-info">
        <i className="bi bi-info-circle"></i>
        <p>
          Only administrators can manage stock listings. Inactive stocks are
          unavailable for new virtual trades.
        </p>
      </div>
    </div>
  );
}

export default AdminStocks;
