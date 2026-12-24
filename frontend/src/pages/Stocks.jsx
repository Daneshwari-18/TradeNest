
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
    }).format(Number(amount) || 0);

  return (
    <div className="stocks-page">
      <div className="stocks-header">
        <div>
          <span className="stocks-eyebrow">
            <i className="bi bi-graph-up-arrow"></i>
            VIRTUAL MARKETPLACE
          </span>

          <h1 className="stocks-title">Explore Stocks</h1>

          <p className="stocks-subtitle">
            Discover companies, compare sample prices and explore
            virtual trading opportunities.
          </p>
        </div>

        <div className="stocks-count-card">
          <span className="stocks-count-icon">
            <i className="bi bi-bar-chart-line"></i>
          </span>
          <div>
            <h3>{stocks.length}</h3>
            <span>Available Stocks</span>
          </div>
        </div>
      </div>

      <div className="stocks-search-card">
        <div className="stocks-search-heading">
          <div>
            <span className="stocks-panel-eyebrow">MARKET SEARCH</span>
            <h2>Find Your Stocks</h2>
            <p>Search by company name, stock symbol or sector.</p>
          </div>
          <span className="stocks-search-decoration">
            <i className="bi bi-search"></i>
          </span>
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

      {error && (
        <div className="stocks-error" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="stocks-loading">
          <div className="spinner-border text-primary" role="status"></div>
          <p>Loading available stocks...</p>
        </div>
      ) : (
        <div className="stocks-table-card">
          <div className="stocks-table-header">
            <div>
              <span className="stocks-panel-eyebrow">MARKET DIRECTORY</span>
              <h2>Market Overview</h2>
              <p>Explore available companies and their sample prices.</p>
            </div>

            <span className="stocks-result-count">
              <i className="bi bi-grid-3x3-gap"></i>
              {filteredStocks.length} Results
            </span>
          </div>

          <div className="table-responsive">
            <table className="table stocks-table align-middle mb-0">
              <thead>
                <tr>
                  <th>COMPANY</th>
                  <th>SYMBOL</th>
                  <th>SECTOR</th>
                  <th>CURRENT PRICE</th>
                  <th>PREVIOUS CLOSE</th>
                  <th>PRICE CHANGE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredStocks.length > 0 ? (
                  filteredStocks.map((stock) => {
                    const change =
                      Number(stock.currentPrice) -
                      Number(stock.previousClose);

                    const isPositive = change >= 0;

                    return (
                      <tr key={stock._id}>
                        <td>
                          <div className="stocks-company-cell">
                            <span className="stocks-company-avatar">
                              {stock.symbol?.slice(0, 2)}
                            </span>
                            <div>
                              <strong>{stock.companyName}</strong>
                              <span>Listed Company</span>
                            </div>
                          </div>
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
                              }`}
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
                            <i className="bi bi-arrow-up-right"></i>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7">
                      <div className="stocks-empty-state">
                        <span>
                          <i className="bi bi-search"></i>
                        </span>
                        <h3>No matching stocks found</h3>
                        <p>
                          Try searching with another company or symbol.
                        </p>
                        {search && (
                          <button
                            type="button"
                            className="stocks-empty-clear"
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

      <div className="stocks-disclaimer">
        <span className="stocks-disclaimer-icon">
          <i className="bi bi-info-circle"></i>
        </span>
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
