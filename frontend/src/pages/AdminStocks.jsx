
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
    <div className="pb-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <div className="text-primary fw-semibold small mb-1">
            ADMINISTRATION
          </div>
          <h2 className="fw-bold mb-1">Stock Management</h2>
          <p className="text-muted mb-0">
            Add, edit, activate and deactivate stocks on TradeNest.
          </p>
        </div>

        <span className="badge bg-primary fs-6 px-3 py-2">
          <i className="bi bi-graph-up me-2"></i>
          Stock Control
        </span>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success" role="alert">
          <i className="bi bi-check-circle me-2"></i>
          {message}
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">Total Stocks</p>
                <h3 className="fw-bold mb-0">{stocks.length}</h3>
                <small className="text-muted">Listed stocks</small>
              </div>
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-3">
                <i className="bi bi-bar-chart-line fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">Active Stocks</p>
                <h3 className="fw-bold text-success mb-0">{activeCount}</h3>
                <small className="text-muted">Available for trading</small>
              </div>
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-3">
                <i className="bi bi-check-circle fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">Inactive Stocks</p>
                <h3 className="fw-bold text-secondary mb-0">{inactiveCount}</h3>
                <small className="text-muted">Unavailable for trading</small>
              </div>
              <div className="bg-secondary bg-opacity-10 text-secondary p-3 rounded-3">
                <i className="bi bi-pause-circle fs-3"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-0 py-3 px-4">
          <h5 className="fw-bold mb-1">
            <i className={`bi ${editingStock ? 'bi-pencil-square' : 'bi-plus-circle'} text-primary me-2`}></i>
            {editingStock ? 'Edit Stock Details' : 'Add New Stock'}
          </h5>
          <small className="text-muted">
            {editingStock
              ? 'Update the selected stock information.'
              : 'Enter the details below to list a new stock.'}
          </small>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="symbol" className="form-label fw-semibold">
                  Stock Symbol
                </label>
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

              <div className="col-md-8">
                <label htmlFor="companyName" className="form-label fw-semibold">
                  Company Name
                </label>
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

              <div className="col-md-4">
                <label htmlFor="currentPrice" className="form-label fw-semibold">
                  Current Price (₹)
                </label>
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

              <div className="col-md-4">
                <label htmlFor="previousClose" className="form-label fw-semibold">
                  Previous Close (₹)
                </label>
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

              <div className="col-md-4">
                <label htmlFor="sector" className="form-label fw-semibold">
                  Sector
                </label>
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

              <div className="col-12">
                <label htmlFor="description" className="form-label fw-semibold">
                  Company Description
                </label>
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

            <div className="d-flex gap-2 mt-4 flex-wrap">
              <button
                type="submit"
                className="btn btn-primary px-4"
                disabled={saving}
              >
                <i className={`bi ${saving ? 'bi-hourglass-split' : editingStock ? 'bi-check-lg' : 'bi-plus-lg'} me-2`}></i>
                {saving
                  ? 'Saving...'
                  : editingStock
                    ? 'Update Stock'
                    : 'Add Stock'}
              </button>

              {editingStock && (
                <button
                  type="button"
                  className="btn btn-outline-secondary px-4"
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

      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-header bg-white border-0 py-3 px-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-1">All Stocks</h5>
              <small className="text-muted">
                Manage listed stocks and their availability.
              </small>
            </div>
            <span className="badge bg-light text-dark border">
              {stocks.length} Records
            </span>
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
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading stocks...
                  </td>
                </tr>
              ) : stocks.length > 0 ? (
                stocks.map((stock) => (
                  <tr key={stock._id}>
                    <td className="ps-4 fw-bold text-primary">
                      {stock.symbol}
                    </td>
                    <td className="fw-semibold">{stock.companyName}</td>
                    <td>{stock.sector}</td>
                    <td className="fw-semibold">
                      {formatCurrency(stock.currentPrice)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          stock.isActive ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        <i className={`bi ${stock.isActive ? 'bi-check-circle' : 'bi-pause-circle'} me-1`}></i>
                        {stock.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEdit(stock)}
                          title="Edit stock"
                        >
                          <i className="bi bi-pencil me-1"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            stock.isActive
                              ? 'btn-outline-danger'
                              : 'btn-outline-success'
                          }`}
                          onClick={() => handleStatusChange(stock)}
                        >
                          <i className={`bi ${stock.isActive ? 'bi-pause-circle' : 'bi-play-circle'} me-1`}></i>
                          {stock.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-5">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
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
        Only administrators can manage stock listings. Inactive stocks are
        unavailable for new virtual trades.
      </div>
    </div>
  );
}

export default AdminStocks;
