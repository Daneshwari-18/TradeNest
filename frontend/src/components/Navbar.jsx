
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active fw-semibold' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <NavLink className="navbar-brand fw-bold" to="/">
          <i className="bi bi-graph-up-arrow me-2"></i>
          TradeNest
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#tradeNestNavbar"
          aria-controls="tradeNestNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="tradeNestNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {user?.role === 'admin' ? (
                <>
                <li className="nav-item">
                    <NavLink to="/admin" className={navLinkClass}>
                    Admin Dashboard
                    </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink to="/admin/stocks" className={navLinkClass}>
                        Stock Management
                        </NavLink>
                        </li>
                        </>
                    ) : (
                <>
                <li className="nav-item">
                  <NavLink to="/dashboard" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/stocks" className={navLinkClass}>
                    Stocks
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/portfolio" className={navLinkClass}>
                    Portfolio
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/watchlist" className={navLinkClass}>
                    Watchlist
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink to="/transactions" className={navLinkClass}>
                    Transactions
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            <span className="text-light small">
              <i className="bi bi-person-circle me-1"></i>
              {user?.fullName || 'User'}
            </span>

            <button
              className="btn btn-outline-light btn-sm"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
