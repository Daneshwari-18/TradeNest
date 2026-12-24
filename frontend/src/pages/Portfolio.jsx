
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Portfolio() {
  const [portfolio, setPortfolio] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const response = await api.get('/portfolio');

        setPortfolio(response.data.holdings || []);
        setSummary(response.data.summary || {});
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load portfolio.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, []);

  const formatCurrency = (amount = 0) =>
    `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const profitLoss = Number(summary.totalProfitLoss || 0);

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">My Portfolio</h2>
          <p className="text-muted mb-0">
            Track your virtual investments and performance.
          </p>
        </div>

        <Link to="/stocks" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Explore Stocks
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading portfolio...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <p className="text-muted mb-2">Total Invested</p>
                  <h4 className="fw-bold">
                    {formatCurrency(summary.totalInvested)}
                  </h4>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <p className="text-muted mb-2">Current Value</p>
                  <h4 className="fw-bold">
                    {formatCurrency(summary.totalCurrentValue)}
                  </h4>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <p className="text-muted mb-2">Total Profit / Loss</p>
                  <h4 className={`fw-bold ${profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatCurrency(profitLoss)}
                  </h4>
                  <small className={profitLoss >= 0 ? 'text-success' : 'text-danger'}>
                    {Number(summary.totalProfitLossPercentage || 0).toFixed(2)}%
                  </small>
                </div>
              </div>
            </div>
          </div>

          {portfolio.length === 0 ? (
            <div className="text-center border rounded-3 p-5">
              <i className="bi bi-pie-chart display-4 text-muted"></i>
              <h5 className="mt-3">Your portfolio is empty</h5>
              <p className="text-muted">
                Buy virtual stocks to see your holdings here.
              </p>
              <Link to="/stocks" className="btn btn-primary">
                Browse Stocks
              </Link>
            </div>
          ) : (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Your Holdings</h5>

                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Stock</th>
                        <th>Company</th>
                        <th>Quantity</th>
                        <th>Average Buy Price</th>
                        <th>Current Price</th>
                        <th>Invested Value</th>
                        <th>Current Value</th>
                        <th>Profit / Loss</th>
                      </tr>
                    </thead>

                    <tbody>
                      {portfolio.map((holding) => (
                        <tr key={holding._id || holding.stock?._id}>
                          <td className="fw-bold">
                            {holding.stock?.symbol}
                          </td>
                          <td>{holding.stock?.companyName}</td>
                          <td>{holding.quantity}</td>
                          <td>{formatCurrency(holding.averageBuyPrice)}</td>
                          <td>{formatCurrency(holding.stock?.currentPrice)}</td>
                          <td>{formatCurrency(holding.investedValue)}</td>
                          <td>{formatCurrency(holding.currentValue)}</td>
                          <td className={holding.profitLoss >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
                            {formatCurrency(holding.profitLoss)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Portfolio;
