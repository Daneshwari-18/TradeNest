
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Stocks.css';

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
      stock.symbol?.toLowerCase().includes(keyword) ||
      stock.companyName?.toLowerCase().includes(keyword) ||
      stock.sector?.toLowerCase().includes(keyword)
    );
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);

  return (
    <div className="stocks-page">

      {/* Page Header */}
      <div className="stocks-header">
        <div>
          <div className="stocks-eyebrow">
            <i className="bi bi-graph-up-arrow me-2"></i>
            VIRTUAL MARKETPLACE
          </div>

          <h2 className="stocks-title">Explore Stocks</h2>

          <p className="stocks-subtitle">
            Discover companies and explore sample stock prices.
          </p>
        </div>

        <div className="stocks-count-card">
          <i className="bi bi-bar-chart-line"></i>
          <div>
            <h4>{stocks.length}</h4>
            <span>Available Stocks</span>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="stocks-search-card">
        <div className="stocks-search-heading">
          <h5>Find Your Stocks</h5>
          <span>Search by company, symbol or sector</span>
        </div>

        <div className="stocks-search-input">
          <i className="bi bi-search"></i>

          <input
            id="stockSearch"
            type="text"
            placeholder="Example: TCS, Infosys, Banking..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              className="stocks-clear-btn"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <i className="bi bi-x-circle"></i>
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      {/* Stocks Table */}
      {loading ? (
        <div className="stocks-loading">
          <div className="spinner-border text-primary" role="status"></div>
          <p>Loading available stocks...</p>
        </div>
      ) : (
        <div className="stocks-table-card">

          <div className="stocks-table-header">
            <div>
              <h5>Market Overview</h5>
              <p>Explore available companies and their prices</p>
            </div>

            <span className="stocks-result-count">
              {filteredStocks.length} Results
            </span>
          </div>

          <div className="table-responsive">
            <table className="table stocks-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Symbol</th>
                  <th>Sector</th>
                  <th>Current Price</th>
                  <th>Previous Close</th>
                  <th>Price Change</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStocks.length > 0 ? (
                  filteredStocks.map((stock) => {
                    const change =
                      stock.currentPrice - stock.previousClose;

                    const isPositive = change >= 0;

                    return (
                      <tr key={stock._id}>
                        <td>
                          <div className="stocks-company-name">
                            {stock.companyName}
                          </div>
                          <small className="text-muted">
                            Listed Company
                          </small>
                        </td>

                        <td>
                          <span className="stocks-symbol">
                            {stock.symbol}
                          </span>
                        </td>

                        <td>
                          <span className="stocks-sector">
                            {stock.sector}
                          </span>
                        </td>

                        <td className="stocks-price">
                          {formatCurrency(stock.currentPrice)}
                        </td>

                        <td className="stocks-previous-price">
                          {formatCurrency(stock.previousClose)}
                        </td>

                        <td>
                          <span
                            className={`stocks-change ${
                              isPositive
                                ? 'stocks-positive'
                                : 'stocks-negative'
                            }`}
                          >
                            <i
                              className={`bi ${
                                isPositive
                                  ? 'bi-arrow-up-right'
                                  : 'bi-arrow-down-right'
                              } me-1`}
                            ></i>
                            {formatCurrency(Math.abs(change))}
                          </span>
                        </td>

                        <td>
                          <Link
                            to={`/stocks/${stock._id}`}
                            className="stocks-view-btn"
                          >
                            View Details
                            <i className="bi bi-arrow-right ms-2"></i>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7">
                      <div className="stocks-empty-state">
                        <i className="bi bi-search"></i>
                        <h6>No matching stocks found</h6>
                        <p>Try searching with another company or symbol.</p>
                        {search && (
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setSearch('')}
                          >
                            Clear Search
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Educational Disclaimer */}
      <div className="stocks-disclaimer">
        <i className="bi bi-info-circle-fill"></i>
        <div>
          <strong>Educational Practice Only</strong>
          <p>
            Stock prices are sample values used for virtual trading practice.
            They are not live market prices, and no real trades are executed.
          </p>
        </div>
      </div>

    </div>
  );
}

export default Stocks;
