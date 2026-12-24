
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/transactions');
        setTransactions(response.data.transactions || []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load transactions.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const formatCurrency = (amount = 0) =>
    `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Transaction History</h2>
          <p className="text-muted mb-0">
            View all your virtual stock purchases and sales.
          </p>
        </div>

        <Link to="/stocks" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Trade Stocks
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center border rounded-3 p-5">
          <i className="bi bi-receipt display-4 text-muted"></i>
          <h5 className="mt-3">No transactions yet</h5>
          <p className="text-muted">
            Your virtual stock purchases and sales will appear here.
          </p>
          <Link to="/stocks" className="btn btn-primary">
            Explore Stocks
          </Link>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-3">
              All Transactions ({transactions.length})
            </h5>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Date & Time</th>
                    <th>Stock</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{formatDate(transaction.createdAt)}</td>
                      <td>
                        <div className="fw-bold">
                          {transaction.stock?.symbol}
                        </div>
                        <small className="text-muted">
                          {transaction.stock?.companyName}
                        </small>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            transaction.type === 'BUY'
                              ? 'bg-success'
                              : 'bg-danger'
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>
                      <td>{transaction.quantity}</td>
                      <td>{formatCurrency(transaction.price)}</td>
                      <td className="fw-semibold">
                        {formatCurrency(transaction.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
