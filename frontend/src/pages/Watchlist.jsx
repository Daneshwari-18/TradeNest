
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Watchlist.css';

function Watchlist() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/watchlist');
      setStocks(response.data.stocks || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load watchlist.');
    } finally {
      setLoading(false);
    }
  };

  const removeStock = async (stockId) => {
    try {
      await api.delete(`/watchlist/${stockId}`);

      setStocks((previousStocks) =>
        previousStocks.filter((stock) => stock._id !== stockId)
      );

      setMessage('Stock removed from watchlist.');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove stock.');
      setMessage('');
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  return (
    <div className="watchlist-page">

      {/* Header */}
      <div className="watchlist-header">
        <div>
          <div className="watchlist-eyebrow">
            <i className="bi bi-bookmark-star-fill"></i>
            YOUR PERSONAL COLLECTION
          </div>

          <h1>My Watchlist</h1>

          <p>Keep track of stocks you are interested in.</p>
        </div>

        <Link to="/stocks" className="watchlist-explore-btn">
          <i className="bi bi-plus-lg"></i>
          Explore Stocks
        </Link>
      </div>

      {/* Feedback */}
      {message && (
        <div className="watchlist-message" role="status">
          <i className="bi bi-check-circle-fill"></i>
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage('')}
            aria-label="Close message"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {error && (
        <div className="watchlist-error" role="alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="watchlist-loading">
          <div className="spinner-border" role="status"></div>
          <p>Loading your saved stocks...</p>
        </div>
      ) : stocks.length === 0 ? (

        /* Empty State */
        <div className="watchlist-card watchlist-empty">
          <div className="watchlist-empty-icon">
            <i className="bi bi-bookmark-star"></i>
          </div>

          <span className="watchlist-empty-eyebrow">
            YOUR WATCHLIST
          </span>

          <h3>Your watchlist is empty</h3>

          <p>
            Save stocks that interest you and keep an eye on their prices
            from one convenient place.
          </p>

          <Link to="/stocks" className="watchlist-explore-btn">
            <i className="bi bi-search"></i>
            Browse Stocks
          </Link>
        </div>

      ) : (
        <>
          {/* Overview */}
          <div className="watchlist-overview">
            <div className="watchlist-info-card">
              <div>
                <span className="watchlist-info-label">
                  SAVED STOCKS
                </span>

                <h2 className="watchlist-info-value">
                  {stocks.length}
                </h2>

                <p>Stocks in your personal collection</p>
              </div>

              <div className="watchlist-info-icon">
                <i className="bi bi-bookmark-star-fill"></i>
              </div>
            </div>

            <div className="watchlist-tip-card">
              <div className="watchlist-tip-icon">
                <i className="bi bi-lightbulb"></i>
              </div>

              <div>
                <h4>Keep an eye on the market</h4>
                <p>
                  Monitor saved stock prices and open their details
                  whenever you want.
                </p>
              </div>
            </div>
          </div>

          {/* Saved Stocks */}
          <div className="watchlist-card">
            <div className="watchlist-card-header">
              <div>
                <div className="watchlist-eyebrow">
                  <i className="bi bi-collection"></i>
                  YOUR SELECTION
                </div>

                <h3>Saved Stocks</h3>

                <p>Your personally selected stocks.</p>
              </div>

              <span className="watchlist-count-badge">
                <i className="bi bi-bookmark-check"></i>
                {stocks.length} Stocks
              </span>
            </div>

            <div className="table-responsive">
              <table className="table align-middle watchlist-table">
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Current Price</th>
                    <th>Previous Close</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {stocks.map((stock) => (
                    <tr key={stock._id}>
                      <td>
                        <div className="watchlist-stock-symbol">
                          {stock.symbol}
                        </div>
                      </td>

                      <td>
                        <div className="watchlist-company">
                          {stock.companyName}
                        </div>
                      </td>

                      <td>
                        <span className="watchlist-sector">
                          {stock.sector}
                        </span>
                      </td>

                      <td className="watchlist-price">
                        {formatCurrency(stock.currentPrice)}
                      </td>

                      <td className="watchlist-previous-price">
                        {formatCurrency(stock.previousClose)}
                      </td>

                      <td>
                        <div className="watchlist-actions">
                          <Link
                            to={`/stocks/${stock._id}`}
                            className="watchlist-view-btn"
                          >
                            <i className="bi bi-eye"></i>
                            View
                          </Link>

                          <button
                            type="button"
                            className="watchlist-remove-btn"
                            onClick={() => removeStock(stock._id)}
                            title="Remove from watchlist"
                            aria-label={`Remove ${stock.symbol} from watchlist`}
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="watchlist-table-footer">
              <i className="bi bi-info-circle-fill"></i>
              Prices are based on the sample stock data available in TradeNest.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Watchlist;
