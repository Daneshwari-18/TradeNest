
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Watchlist() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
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
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">My Watchlist</h2>
          <p className="text-muted mb-0">
            Keep track of stocks you are interested in.
          </p>
        </div>

        <Link to="/stocks" className="btn btn-outline-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Explore Stocks
        </Link>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading watchlist...</p>
        </div>
      ) : stocks.length === 0 ? (
        <div className="text-center border rounded-3 p-5">
          <i className="bi bi-bookmark-star display-4 text-muted"></i>
          <h5 className="mt-3">Your watchlist is empty</h5>
          <p className="text-muted">
            Add stocks to your watchlist to track them here.
          </p>
          <Link to="/stocks" className="btn btn-primary">
            Browse Stocks
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Stock</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Current Price</th>
                <th>Previous Close</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {stocks.map((stock) => (
                <tr key={stock._id}>
                  <td className="fw-bold">{stock.symbol}</td>
                  <td>{stock.companyName}</td>
                  <td>{stock.sector}</td>
                  <td>₹{stock.currentPrice?.toLocaleString('en-IN')}</td>
                  <td>₹{stock.previousClose?.toLocaleString('en-IN')}</td>
                  <td>
                    <div className="d-flex gap-2">
                      <Link
                        to={`/stocks/${stock._id}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        View
                      </Link>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeStock(stock._id)}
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
      )}
    </div>
  );
}

export default Watchlist;
