
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Transactions.css';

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
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const totalBuys = transactions
    .filter((transaction) => transaction.type === 'BUY')
    .reduce(
      (total, transaction) => total + Number(transaction.totalAmount || 0),
      0
    );

  const totalSells = transactions
    .filter((transaction) => transaction.type === 'SELL')
    .reduce(
      (total, transaction) => total + Number(transaction.totalAmount || 0),
      0
    );

  const buyCount = transactions.filter(
    (transaction) => transaction.type === 'BUY'
  ).length;

  const sellCount = transactions.filter(
    (transaction) => transaction.type === 'SELL'
  ).length;

  return (
    <div className="container transactions-page">
      <div className="transactions-header">
        <div>
          <h2>Transaction History</h2>
          <p>Track all your virtual stock purchases and sales.</p>
        </div>

        <Link to="/stocks" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Trade Stocks
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="transactions-loading">
          <div className="spinner-border text-primary"></div>
          <p className="mt-3 mb-0">Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="transactions-card transactions-empty">
          <i className="bi bi-receipt transactions-empty-icon"></i>
          <h5>No transactions yet</h5>
          <p>
            Your virtual stock purchases and sales will appear here.
          </p>
          <Link to="/stocks" className="btn btn-primary">
            Explore Stocks
          </Link>
        </div>
      ) : (
        <>
          <div className="transactions-summary">
            <div className="transaction-stat-card">
              <p className="transaction-stat-label">Total Transactions</p>
              <h3 className="transaction-stat-value">
                {transactions.length}
              </h3>
            </div>

            <div className="transaction-stat-card">
              <p className="transaction-stat-label">
                Total Buy Amount ({buyCount} buys)
              </p>
              <h3 className="transaction-stat-value">
                {formatCurrency(totalBuys)}
              </h3>
            </div>

            <div className="transaction-stat-card">
              <p className="transaction-stat-label">
                Total Sell Amount ({sellCount} sells)
              </p>
              <h3 className="transaction-stat-value">
                {formatCurrency(totalSells)}
              </h3>
            </div>
          </div>

          <div className="transactions-card">
            <div className="transactions-card-header">
              <div>
                <h5>All Transactions</h5>
                <p>Complete history of your virtual trades.</p>
              </div>

              <span className="badge bg-light text-dark border">
                {transactions.length} Records
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle transactions-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Stock</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction._id || transaction.id}>
                      <td>{formatDate(transaction.createdAt)}</td>

                      <td>
                        <div className="transaction-stock-symbol">
                          {transaction.stock?.symbol || 'N/A'}
                        </div>
                        <div className="transaction-company">
                          {transaction.stock?.companyName || 'Unknown Company'}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`transaction-type ${
                            transaction.type === 'BUY'
                              ? 'transaction-buy'
                              : 'transaction-sell'
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td>{transaction.quantity}</td>

                      <td>{formatCurrency(transaction.price)}</td>

                      <td className="transaction-amount">
                        {formatCurrency(transaction.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <p className="text-muted small mt-4 mb-0">
        All transactions represent virtual trades for educational practice.
      </p>
    </div>
  );
}

export default Transactions;
