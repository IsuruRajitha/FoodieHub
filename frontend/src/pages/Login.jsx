import { useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import {
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaSpinner,
} from 'react-icons/fa';

import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [fieldErrors, setFieldErrors] =
    useState({});

  const [generalError, setGeneralError] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [name]: '',
    }));

    setGeneralError('');
  }

  function validateForm() {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email =
        'Email address is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      errors.email =
        'Enter a valid email address.';
    }

    if (!formData.password) {
      errors.password =
        'Password is required.';
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setGeneralError('');

    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    const result = await login(
      formData.email,
      formData.password
    );

    if (!result.success) {
      setGeneralError(result.message);
      setIsLoading(false);
      return;
    }

    setIsLoading(false);

    if (result.user?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/');
    }
  }

  return (
    <AuthLayout
      image="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=1200&auto=format&fit=crop&q=80"
      imageText="Good food is waiting for you."
    >
      <div className="auth-card">
        <span className="auth-eyebrow">
          Welcome back
        </span>

        <h1>Sign In</h1>

        <p className="auth-description">
          Sign in to continue ordering your
          favourite meals.
        </p>

        {generalError && (
          <div
            className="auth-error"
            role="alert"
          >
            {generalError}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="auth-form-group">
            <label htmlFor="email">
              Email Address
            </label>

            <div
              className={`input-wrapper ${
                fieldErrors.email
                  ? 'input-error'
                  : ''
              }`}
            >
              <FaEnvelope className="input-icon" />

              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@email.com"
                autoComplete="email"
                disabled={isLoading}
              />
            </div>

            {fieldErrors.email && (
              <span className="field-error-message">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">
              Password
            </label>

            <div
              className={`input-wrapper password-input-wrapper ${
                fieldErrors.password
                  ? 'input-error'
                  : ''
              }`}
            >
              <FaLock className="input-icon" />

              <input
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={isLoading}
              />

              <button
                type="button"
                className="password-toggle-button"
                onClick={() =>
                  setShowPassword(
                    (currentValue) =>
                      !currentValue
                  )
                }
                disabled={isLoading}
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>
            </div>

            {fieldErrors.password && (
              <span className="field-error-message">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="auth-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="forgot-password-button"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <FaSpinner className="button-spinner" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p className="auth-switch">
          Don&apos;t have an account?{' '}
          <Link to="/register">
            Create account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Login;