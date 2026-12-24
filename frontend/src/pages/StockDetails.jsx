
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function StockDetails() {
  const { id } = useParams();
  const { refreshUser } = useAuth();

  const [stock, setStock] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const response = await api.get(`/stocks/${id}`);
        setStock(response.data.stock);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load stock details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStock();
  }, [id]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const handleTrade = async (type) => {
    setError('');
    setMessage('');

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError('Please enter a valid positive quantity.');
      return;
    }

    setActionLoading(true);

    try {
      const response = await api.post(`/trading/${type}`, {
        stockId: stock._id,
        quantity: Number(quantity),
      });

      await refreshUser();

      setMessage(
        response.data.message ||
        `${type === 'buy' ? 'Purchase' : 'Sale'} completed successfully!`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Transaction could not be completed.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleWatchlist = async () => {
    setError('');
    setMessage('');
    setActionLoading(true);

    try {
      const response = await api.post('/watchlist', {
        stockId: stock._id,
      });

      setMessage(response.data.message || 'Stock added to watchlist!');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to add stock to watchlist.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="text-muted mt-3">Loading stock details...</p>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error || 'Stock not found.'}
        </div>
        <Link to="/stocks" className="btn btn-primary">
          Back to Stocks
        </Link>
      </div>
    );
  }

  const priceChange = stock.currentPrice - stock.previousClose;
  const isPositive = priceChange >= 0;

  return (
    <div className="min-vh-100 bg-light">

      {/* Navigation */}
      <nav className="navbar navbar-dark bg-primary shadow-sm">
        <div className="container">
          <Link to="/dashboard" className="navbar-brand fw-bold fs-4">
            <i className="bi bi-graph-up-arrow me-2"></i>
            TradeNest
          </Link>

          <Link to="/stocks" className="btn btn-outline-light btn-sm">
            <i className="bi bi-arrow-left me-1"></i>
            All Stocks
          </Link>
        </div>
      </nav>

      <main className="container py-4">

        {/* Stock Header */}
        <div className="mb-4">
          <h2 className="fw-bold text-dark opacity-100">
            {stock.companyName}
          </h2>

          <span className="badge bg-primary me-2">
            {stock.symbol}
          </span>

          <span className="text-secondary">
            {stock.sector}
          </span>
        </div>

        {/* Success Message */}
        {message && (
          <div className="alert alert-success">
            <i className="bi bi-check-circle me-2"></i>
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger">
            <i className="bi bi-exclamation-circle me-2"></i>
            {error}
          </div>
        )}

        <div className="row g-4">

          {/* Stock Information */}
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">

                <h6 className="text-secondary fw-semibold">
                  Current Sample Price
                </h6>

                <h2 className="fw-bold mb-2 text-dark opacity-100">
                  {formatCurrency(stock.currentPrice)}
                </h2>

                <p className={isPositive ? 'text-success' : 'text-danger'}>
                  <i
                    className={`bi ${
                      isPositive
                        ? 'bi-arrow-up-right'
                        : 'bi-arrow-down-right'
                    } me-1`}
                  ></i>

                  {formatCurrency(Math.abs(priceChange))}
                  {' compared with previous close'}
                </p>

                <hr />

                {/* Additional Information */}
                <div className="row g-3">

                  <div className="col-6">
                    <small className="text-secondary">
                      Previous Close
                    </small>

                    <h6 className="fw-semibold mt-1 text-dark">
                      {formatCurrency(stock.previousClose)}
                    </h6>
                  </div>

                  <div className="col-6">
                    <small className="text-secondary">
                      Sector
                    </small>

                    <h6 className="fw-semibold mt-1 text-dark">
                      {stock.sector}
                    </h6>
                  </div>

                </div>

                <hr />

                {/* Company Description */}
                <h5 className="fw-bold text-dark">
                  About the Company
                </h5>

                <p className="text-secondary mb-0">
                  {stock.description ||
                    'No company description available.'}
                </p>

              </div>
            </div>
          </div>

          {/* Virtual Trading */}
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">

                <h5 className="fw-bold text-dark mb-3">
                  Virtual Trading
                </h5>

                <label
                  htmlFor="quantity"
                  className="form-label fw-semibold"
                >
                  Quantity
                </label>

                <input
                  id="quantity"
                  type="number"
                  min="1"
                  step="1"
                  className="form-control mb-3"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />

                {/* Estimated Value */}
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-secondary">
                    Estimated Value
                  </span>

                  <strong className="text-dark">
                    {formatCurrency(
                      stock.currentPrice * (Number(quantity) || 0)
                    )}
                  </strong>
                </div>

                {/* Buy Button */}
                <button
                  className="btn btn-success w-100 mb-2"
                  onClick={() => handleTrade('buy')}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Processing...' : 'Buy Stock'}
                </button>

                {/* Sell Button */}
                <button
                  className="btn btn-danger w-100 mb-3"
                  onClick={() => handleTrade('sell')}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Processing...' : 'Sell Stock'}
                </button>

                {/* Watchlist Button */}
                <button
                  className="btn btn-outline-primary w-100"
                  onClick={handleWatchlist}
                  disabled={actionLoading}
                >
                  <i className="bi bi-bookmark-plus me-2"></i>
                  Add to Watchlist
                </button>

                <p className="text-secondary small mt-3 mb-0">
                  All transactions use virtual money. No real trades or
                  payments are involved.
                </p>

              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default StockDetails;
