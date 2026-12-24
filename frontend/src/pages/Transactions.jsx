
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
    <div className="transactions-page">

      {/* Header */}
      <div className="transactions-header">
        <div>
          <div className="transactions-eyebrow">
            <i className="bi bi-arrow-left-right"></i>
            TRADING ACTIVITY
          </div>

          <h1>Transaction History</h1>

          <p>Track all your virtual stock purchases and sales.</p>
        </div>

        <Link to="/stocks" className="transactions-trade-btn">
          <i className="bi bi-plus-lg"></i>
          Trade Stocks
        </Link>
      </div>

      {error && (
        <div className="transactions-error" role="alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      {loading ? (
        <div className="transactions-loading">
          <div className="spinner-border" role="status"></div>
          <p>Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="transactions-card transactions-empty">
          <div className="transactions-empty-icon">
            <i className="bi bi-receipt"></i>
          </div>

          <span className="transactions-empty-eyebrow">
            YOUR ACTIVITY
          </span>

          <h3>No transactions yet</h3>

          <p>
            Your virtual stock purchases and sales will appear here.
            Start exploring stocks to make your first virtual trade.
          </p>

          <Link to="/stocks" className="transactions-trade-btn">
            <i className="bi bi-search"></i>
            Explore Stocks
          </Link>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="transactions-section-heading">
            <div>
              <h3>Trading Summary</h3>
              <p>An overview of your trading activity</p>
            </div>

            <span className="transactions-count-label">
              <i className="bi bi-receipt-cutoff"></i>
              {transactions.length} Records
            </span>
          </div>

          <div className="transactions-summary">

            <div className="transaction-stat-card">
              <div className="transaction-stat-top">
                <span className="transaction-stat-label">
                  Total Transactions
                </span>

                <div className="transaction-stat-icon stat-icon-blue">
                  <i className="bi bi-arrow-left-right"></i>
                </div>
              </div>

              <h3 className="transaction-stat-value">
                {transactions.length}
              </h3>

              <p className="transaction-stat-caption">
                All recorded virtual trades
              </p>
            </div>

            <div className="transaction-stat-card">
              <div className="transaction-stat-top">
                <span className="transaction-stat-label">
                  Total Buy Amount
                </span>

                <div className="transaction-stat-icon stat-icon-green">
                  <i className="bi bi-cart-plus"></i>
                </div>
              </div>

              <h3 className="transaction-stat-value">
                {formatCurrency(totalBuys)}
              </h3>

              <p className="transaction-stat-caption">
                {buyCount} {buyCount === 1 ? 'purchase' : 'purchases'} recorded
              </p>
            </div>

            <div className="transaction-stat-card">
              <div className="transaction-stat-top">
                <span className="transaction-stat-label">
                  Total Sell Amount
                </span>

                <div className="transaction-stat-icon stat-icon-red">
                  <i className="bi bi-cart-dash"></i>
                </div>
              </div>

              <h3 className="transaction-stat-value">
                {formatCurrency(totalSells)}
              </h3>

              <p className="transaction-stat-caption">
                {sellCount} {sellCount === 1 ? 'sale' : 'sales'} recorded
              </p>
            </div>

          </div>

          {/* Transaction Table */}
          <div className="transactions-card">

            <div className="transactions-card-header">
              <div>
                <div className="transactions-eyebrow">
                  <i className="bi bi-clock-history"></i>
                  ACTIVITY LOG
                </div>

                <h3>All Transactions</h3>

                <p>Complete history of your virtual trades.</p>
              </div>

              <span className="transactions-record-badge">
                {transactions.length} Records
              </span>
            </div>

            <div className="table-responsive">
              <table className="table align-middle transactions-table">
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
                      <td>
                        <div className="transaction-date">
                          {formatDate(transaction.createdAt)}
                        </div>
                      </td>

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
                          <i
                            className={`bi ${
                              transaction.type === 'BUY'
                                ? 'bi-arrow-down-left'
                                : 'bi-arrow-up-right'
                            }`}
                          ></i>
                          {transaction.type}
                        </span>
                      </td>

                      <td>
                        <span className="transaction-quantity">
                          {transaction.quantity}
                        </span>
                      </td>

                      <td>{formatCurrency(transaction.price)}</td>

                      <td className="transaction-amount">
                        {formatCurrency(transaction.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="transactions-table-footer">
              <i className="bi bi-info-circle-fill"></i>
              All transactions represent virtual trades for educational practice.
            </div>

          </div>
        </>
      )}
    </div>
  );
}

export default Transactions;
