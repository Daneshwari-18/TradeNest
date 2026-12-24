
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Stocks() {
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const response = await api.get('/stocks');
        setStocks(response.data.stocks || []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load stocks.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, []);

  const filteredStocks = stocks.filter((stock) => {
    const keyword = search.toLowerCase();

    return (
      stock.symbol.toLowerCase().includes(keyword) ||
      stock.companyName.toLowerCase().includes(keyword) ||
      stock.sector.toLowerCase().includes(keyword)
    );
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-primary shadow-sm">
        <div className="container">
          <Link to="/dashboard" className="navbar-brand fw-bold fs-4">
            <i className="bi bi-graph-up-arrow me-2"></i>
            TradeNest
          </Link>
          <Link to="/dashboard" className="btn btn-outline-light btn-sm">
            <i className="bi bi-arrow-left me-1"></i>
            Dashboard
          </Link>
        </div>
      </nav>

      <main className="container py-4">
        <div className="mb-4">
          <h2 className="fw-bold">Explore Stocks</h2>
          <p className="text-muted">
            Browse companies and explore available sample stock prices.
          </p>
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <label htmlFor="stockSearch" className="form-label fw-semibold">
              Search stocks
            </label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search"></i>
              </span>
              <input
                id="stockSearch"
                type="text"
                className="form-control"
                placeholder="Search by symbol, company or sector..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="text-muted mt-3">Loading stocks...</p>
          </div>
        ) : (
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h5 className="fw-bold mb-0">
                Available Stocks ({filteredStocks.length})
              </h5>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Company</th>
                    <th>Symbol</th>
                    <th>Sector</th>
                    <th>Current Price</th>
                    <th>Previous Close</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStocks.length > 0 ? (
                    filteredStocks.map((stock) => {
                      const change =
                        stock.currentPrice - stock.previousClose;

                      return (
                        <tr key={stock._id}>
                          <td className="fw-semibold">
                            {stock.companyName}
                          </td>
                          <td>
                            <span className="badge bg-primary-subtle text-primary">
                              {stock.symbol}
                            </span>
                          </td>
                          <td>{stock.sector}</td>
                          <td className="fw-semibold">
                            {formatCurrency(stock.currentPrice)}
                          </td>
                          <td>
                            {formatCurrency(stock.previousClose)}
                          </td>
                          <td>
                            <Link
                              to={`/stocks/${stock._id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              View Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-5">
                        No matching stocks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="alert alert-info border-0 mt-4">
          <i className="bi bi-info-circle me-2"></i>
          Stock prices are sample values used for virtual trading practice,
          not live market prices.
        </div>
      </main>
    </div>
  );
}

export default Stocks;
