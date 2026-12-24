
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './auth.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(formData.email, formData.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tn-auth-page">
      <div className="tn-auth-card">
        <div className="tn-auth-brand-panel">
          <div className="tn-auth-brand">
            <span className="tn-auth-logo">
              <i className="bi bi-graph-up-arrow"></i>
            </span>
            <span>TradeNest</span>
          </div>

          <div className="tn-auth-brand-content">
            <span className="tn-auth-eyebrow">
              VIRTUAL TRADING PLATFORM
            </span>

            <h1>Build your trading confidence.</h1>

            <p>
              Learn, explore and practice stock trading with virtual money.
              Build your portfolio without risking real money.
            </p>

            <div className="tn-auth-feature">
              <span className="tn-auth-feature-icon">
                <i className="bi bi-shield-check"></i>
              </span>
              <div>
                <strong>Practice without risk</strong>
                <span>Safe practice. Smarter decisions.</span>
              </div>
            </div>
          </div>

          <div className="tn-auth-brand-footer">
            <span>TRADE SMARTER. LEARN BETTER.</span>
          </div>
        </div>

        <div className="tn-auth-form-panel">
          <div className="tn-auth-mobile-brand">
            <span className="tn-auth-logo">
              <i className="bi bi-graph-up-arrow"></i>
            </span>
            <strong>TradeNest</strong>
          </div>

          <div className="tn-auth-form-content">
            <span className="tn-auth-eyebrow">WELCOME BACK</span>
            <h2>Sign in to TradeNest</h2>
            <p className="tn-auth-subtitle">
              Enter your details to access your account.
            </p>

            {error && (
              <div className="tn-auth-error" role="alert">
                <i className="bi bi-exclamation-circle"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="tn-auth-field">
                <label htmlFor="email">Email Address</label>
                <div className="tn-auth-input-wrap">
                  <i className="bi bi-envelope"></i>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="tn-auth-field">
                <label htmlFor="password">Password</label>
                <div className="tn-auth-input-wrap">
                  <i className="bi bi-lock"></i>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="tn-auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="tn-auth-submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <i className="bi bi-arrow-right"></i>}
              </button>
            </form>

            <div className="tn-auth-divider">
              <span>NEW TO TRADENEST?</span>
            </div>

            <p className="tn-auth-switch">
              Don't have an account?{' '}
              <Link to="/register">Create Account</Link>
            </p>

            <div className="tn-auth-security">
              <i className="bi bi-shield-lock"></i>
              Your account is protected with secure authentication.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
