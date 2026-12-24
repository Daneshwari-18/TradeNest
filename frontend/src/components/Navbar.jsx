
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `tn-nav-link ${isActive ? 'active' : ''}`;

  return (
    <nav className="tn-navbar navbar navbar-expand-lg">
      <div className="container-fluid tn-navbar-container">

        <NavLink className="tn-brand" to="/">
          <span className="tn-brand-icon">
            <i className="bi bi-graph-up-arrow"></i>
          </span>
          <span>
            Trade<span>Nest</span>
            <small>VIRTUAL TRADING PLATFORM</small>
          </span>
        </NavLink>

        <button
          className="navbar-toggler tn-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#tradeNestNavbar"
          aria-controls="tradeNestNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <i className="bi bi-list"></i>
        </button>

        <div className="collapse navbar-collapse" id="tradeNestNavbar">

          <ul className="navbar-nav tn-nav-links mx-auto">

            {user?.role === 'admin' ? (
              <>
                <li className="nav-item">
                  <NavLink to="/admin" className={navLinkClass}>
                    <i className="bi bi-grid-1x2"></i>
                    Dashboard
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/admin/stocks" className={navLinkClass}>
                    <i className="bi bi-sliders"></i>
                    Stock Management
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink to="/dashboard" className={navLinkClass}>
                    <i className="bi bi-grid-1x2"></i>
                    Dashboard
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/stocks" className={navLinkClass}>
                    <i className="bi bi-graph-up"></i>
                    Stocks
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/portfolio" className={navLinkClass}>
                    <i className="bi bi-wallet2"></i>
                    Portfolio
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/watchlist" className={navLinkClass}>
                    <i className="bi bi-star"></i>
                    Watchlist
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/transactions" className={navLinkClass}>
                    <i className="bi bi-arrow-left-right"></i>
                    Transactions
                  </NavLink>
                </li>
              </>
            )}

          </ul>

          <div className="tn-user-section">
            <div className="tn-user-info">
              <div className="tn-avatar">
                <i className="bi bi-person-fill"></i>
              </div>

              <div className="tn-user-details">
                <span>{user?.fullName || 'User'}</span>
                <small>{user?.role === 'admin' ? 'Administrator' : 'Investor'}</small>
              </div>
            </div>

            <button
              className="tn-logout-btn"
              onClick={handleLogout}
              type="button"
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Logout</span>
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
