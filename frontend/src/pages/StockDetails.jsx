
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './StockDetails.css';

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
    }).format(Number(amount) || 0);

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
      <div className="stock-details-loading">
        <div className="spinner-border text-primary"></div>
        <p>Loading stock details...</p>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="stock-details-page">
        <div className="stock-details-error">
          {error || 'Stock not found.'}
        </div>
        <Link to="/stocks" className="stock-back-btn">
          <i className="bi bi-arrow-left"></i>
          Back to Stocks
        </Link>
      </div>
    );
  }

  const priceChange =
    Number(stock.currentPrice) - Number(stock.previousClose);

  const isPositive = priceChange >= 0;
  const estimatedValue =
    Number(stock.currentPrice) * (Number(quantity) || 0);

  const percentageChange = Number(stock.previousClose)
    ? (priceChange / Number(stock.previousClose)) * 100
    : 0;

  return (
    <div className="stock-details-page">

      {/* Page Header */}
      <div className="stock-details-header">
        <div>
          <span className="stock-details-eyebrow">
            <i className="bi bi-bar-chart-line"></i>
            MARKET INSTRUMENT
          </span>

          <div className="stock-details-title-row">
            <h1>{stock.companyName}</h1>
            <span className="stock-details-symbol">{stock.symbol}</span>
          </div>

          <p className="stock-details-subtitle">
            <i className="bi bi-building"></i>
            {stock.sector}
          </p>
        </div>

        <Link to="/stocks" className="stock-back-btn">
          <i className="bi bi-arrow-left"></i>
          All Stocks
        </Link>
      </div>

      {/* Notifications */}
      {message && (
        <div className="stock-details-success" role="status">
          <i className="bi bi-check-circle-fill"></i>
          {message}
        </div>
      )}

      {error && (
        <div className="stock-details-error" role="alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      <div className="stock-details-grid">

        {/* Stock Information */}
        <section className="stock-info-card">
          <div className="stock-info-card-header">
            <div>
              <span className="stock-panel-eyebrow">PRICE OVERVIEW</span>
              <h2>Stock Information</h2>
            </div>

            <span className="stock-info-icon">
              <i className="bi bi-graph-up"></i>
            </span>
          </div>

          <div className="stock-price-section">
            <span className="stock-price-label">Current Sample Price</span>

            <h2>{formatCurrency(stock.currentPrice)}</h2>

            <span className={`stock-price-change ${isPositive ? 'positive' : 'negative'}`}>
              <i className={`bi ${isPositive ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`}></i>
              {formatCurrency(Math.abs(priceChange))}
              <span>({percentageChange >= 0 ? '+' : ''}{percentageChange.toFixed(2)}%)</span>
            </span>

            <p>Compared with previous close</p>
          </div>

          <div className="stock-metrics-grid">
            <div className="stock-metric">
              <span>Previous Close</span>
              <strong>{formatCurrency(stock.previousClose)}</strong>
            </div>

            <div className="stock-metric">
              <span>Sector</span>
              <strong>{stock.sector}</strong>
            </div>

            <div className="stock-metric">
              <span>Stock Symbol</span>
              <strong>{stock.symbol}</strong>
            </div>

            <div className="stock-metric">
              <span>Price Movement</span>
              <strong className={isPositive ? 'metric-positive' : 'metric-negative'}>
                {isPositive ? 'Positive' : 'Negative'}
              </strong>
            </div>
          </div>

          <div className="stock-company-description">
            <span className="stock-panel-eyebrow">COMPANY PROFILE</span>
            <h3>About the Company</h3>
            <p>
              {stock.description ||
                'No company description available.'}
            </p>
          </div>

          <div className="stock-data-note">
            <i className="bi bi-info-circle"></i>
            Prices displayed here are sample values for educational
            virtual trading practice.
          </div>
        </section>

        {/* Virtual Trading */}
        <section className="stock-trading-card">
          <div className="stock-trading-header">
            <div>
              <span className="stock-panel-eyebrow">TRADE EXECUTION</span>
              <h2>Virtual Trading</h2>
              <p>Practice buying and selling with virtual money.</p>
            </div>

            <span className="stock-trading-icon">
              <i className="bi bi-arrow-left-right"></i>
            </span>
          </div>

          <div className="stock-trading-body">
            <label htmlFor="quantity">Quantity</label>

            <div className="stock-quantity-input">
              <i className="bi bi-boxes"></i>
              <input
                id="quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
              <span>Shares</span>
            </div>

            <div className="stock-estimated-value">
              <div>
                <span>Estimated Trade Value</span>
                <small>{formatCurrency(stock.currentPrice)} × {Number(quantity) || 0} shares</small>
              </div>

              <strong>{formatCurrency(estimatedValue)}</strong>
            </div>

            <div className="stock-trade-buttons">
              <button
                type="button"
                className="stock-buy-btn"
                onClick={() => handleTrade('buy')}
                disabled={actionLoading}
              >
                <i className="bi bi-arrow-down-left-circle"></i>
                {actionLoading ? 'Processing...' : 'Buy Stock'}
              </button>

              <button
                type="button"
                className="stock-sell-btn"
                onClick={() => handleTrade('sell')}
                disabled={actionLoading}
              >
                <i className="bi bi-arrow-up-right-circle"></i>
                {actionLoading ? 'Processing...' : 'Sell Stock'}
              </button>
            </div>

            <div className="stock-trading-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="stock-watchlist-btn"
              onClick={handleWatchlist}
              disabled={actionLoading}
            >
              <i className="bi bi-bookmark-plus"></i>
              Add to Watchlist
            </button>

            <div className="stock-trading-disclaimer">
              <i className="bi bi-shield-check"></i>
              <p>
                Safe practice environment. All transactions use virtual
                money. No real trades or payments are involved.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default StockDetails;
