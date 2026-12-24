
import { useEffect, useState } from 'react';
import api from '../services/api';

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
      setError(
        err.response?.data?.message || 'Unable to load stocks.'
      );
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
      setError(
        err.response?.data?.message || 'Unable to save stock.'
      );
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

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold">Stock Management</h2>
        <p className="text-muted">
          Add, edit, activate and deactivate stocks on TradeNest.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="text-muted">Total Stocks</div>
              <h3 className="fw-bold">{stocks.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="text-muted">Active Stocks</div>
              <h3 className="fw-bold text-success">{activeCount}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">
            {editingStock ? 'Edit Stock' : 'Add New Stock'}
          </h5>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Stock Symbol</label>
                <input
                  className="form-control"
                  name="symbol"
                  value={formData.symbol}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingStock)}
                  placeholder="e.g. TCS"
                />
              </div>

              <div className="col-md-8">
                <label className="form-label">Company Name</label>
                <input
                  className="form-control"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  placeholder="Company name"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Current Price (₹)</label>
                <input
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

              <div className="col-md-4">
                <label className="form-label">Previous Close (₹)</label>
                <input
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

              <div className="col-md-4">
                <label className="form-label">Sector</label>
                <input
                  className="form-control"
                  name="sector"
                  value={formData.sector}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Technology"
                />
              </div>

              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Company description"
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingStock
                    ? 'Update Stock'
                    : 'Add Stock'}
              </button>

              {editingStock && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">All Stocks</h5>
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
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    Loading stocks...
                  </td>
                </tr>
              ) : stocks.length > 0 ? (
                stocks.map((stock) => (
                  <tr key={stock._id}>
                    <td className="fw-bold">{stock.symbol}</td>
                    <td>{stock.companyName}</td>
                    <td>{stock.sector}</td>
                    <td>{formatCurrency(stock.currentPrice)}</td>
                    <td>
                      <span
                        className={`badge ${
                          stock.isActive ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {stock.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEdit(stock)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className={`btn btn-sm ${
                            stock.isActive
                              ? 'btn-outline-danger'
                              : 'btn-outline-success'
                          }`}
                          onClick={() => handleStatusChange(stock)}
                        >
                          {stock.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No stocks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminStocks;
