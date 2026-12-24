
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
    <div className="container watchlist-page">
      <div className="watchlist-header">
        <div>
          <h2>My Watchlist</h2>
          <p>Keep track of stocks you are interested in.</p>
        </div>

        <Link to="/stocks" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Explore Stocks
        </Link>
      </div>

      {message && (
        <div className="alert alert-success alert-dismissible fade show">
          <i className="bi bi-check-circle me-2"></i>
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="watchlist-loading">
          <div className="spinner-border text-primary"></div>
          <p className="mt-3 mb-0">Loading watchlist...</p>
        </div>
      ) : stocks.length === 0 ? (
        <div className="watchlist-card watchlist-empty">
          <i className="bi bi-bookmark-star watchlist-empty-icon"></i>
          <h5>Your watchlist is empty</h5>
          <p>
            Add stocks to your watchlist to keep track of them here.
          </p>
          <Link to="/stocks" className="btn btn-primary">
            Browse Stocks
          </Link>
        </div>
      ) : (
        <>
          <div className="watchlist-info-card">
            <div>
              <p className="watchlist-info-label">Saved Stocks</p>
              <h3 className="watchlist-info-value">{stocks.length}</h3>
            </div>

            <i className="bi bi-bookmark-star fs-2 text-primary"></i>
          </div>

          <div className="watchlist-card">
            <div className="watchlist-card-header">
              <div>
                <h5>Saved Stocks</h5>
                <p>Your personally selected stocks.</p>
              </div>

              <span className="badge bg-light text-dark border">
                {stocks.length} Stocks
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle watchlist-table">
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

                      <td>{stock.companyName}</td>

                      <td>
                        <span className="watchlist-sector">
                          {stock.sector}
                        </span>
                      </td>

                      <td className="watchlist-price">
                        {formatCurrency(stock.currentPrice)}
                      </td>

                      <td>
                        {formatCurrency(stock.previousClose)}
                      </td>

                      <td>
                        <div className="watchlist-actions">
                          <Link
                            to={`/stocks/${stock._id}`}
                            className="btn btn-sm btn-outline-primary"
                          >
                            <i className="bi bi-eye me-1"></i>
                            View
                          </Link>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeStock(stock._id)}
                            title="Remove from watchlist"
                            aria-label={`Remove ${stock.symbol} from watchlist`}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <p className="watchlist-footer">
        Watchlist prices are based on the sample stock data available in TradeNest.
      </p>
    </div>
  );
}

export default Watchlist;
