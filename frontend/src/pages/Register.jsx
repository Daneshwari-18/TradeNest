
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './auth.css';
import './Register.css';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      await register(
        formData.fullName,
        formData.email,
        formData.password
      );

      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tn-auth-page">
      <div className="tn-auth-card tn-register-card">
        <div className="tn-auth-brand-panel">
          <div className="tn-auth-brand">
            <span className="tn-auth-logo">
              <i className="bi bi-graph-up-arrow"></i>
            </span>
            <span>TradeNest</span>
          </div>

          <div className="tn-auth-brand-content">
            <span className="tn-auth-eyebrow">YOUR TRADING JOURNEY STARTS HERE</span>

            <h1>Turn curiosity into confidence.</h1>

            <p>
              Create your account and explore the world of stock trading
              through a safe virtual trading experience.
            </p>

            <div className="tn-auth-feature">
              <span className="tn-auth-feature-icon">
                <i className="bi bi-wallet2"></i>
              </span>
              <div>
                <strong>₹1,00,000 virtual starting balance</strong>
                <span>Learn to trade without risking real money.</span>
              </div>
            </div>
          </div>

          <div className="tn-auth-brand-footer">
            TRADE SMARTER. LEARN BETTER.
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
            <span className="tn-auth-eyebrow">GET STARTED</span>
            <h2>Create your account</h2>
            <p className="tn-auth-subtitle">
              Join TradeNest and start practicing today.
            </p>

            {error && (
              <div className="tn-auth-error" role="alert">
                <i className="bi bi-exclamation-circle"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="tn-auth-field">
                <label htmlFor="fullName">Full Name</label>
                <div className="tn-auth-input-wrap">
                  <i className="bi bi-person"></i>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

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
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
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

              <div className="tn-auth-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="tn-auth-input-wrap">
                  <i className="bi bi-shield-lock"></i>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="tn-auth-password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="tn-auth-submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && <i className="bi bi-arrow-right"></i>}
              </button>
            </form>

            <div className="tn-auth-divider">
              <span>ALREADY A MEMBER?</span>
            </div>

            <p className="tn-auth-switch">
              Already have an account?{' '}
              <Link to="/login">Sign In</Link>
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

export default Register;
