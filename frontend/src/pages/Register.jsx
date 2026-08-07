import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaPhone,
  FaSpinner,
  FaUser,
} from 'react-icons/fa';

import AuthLayout from '../components/AuthLayout';


function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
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

    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      errors.email = 'Enter a valid email address.';
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (
      !/^[0-9]{10}$/.test(formData.phone.trim())
    ) {
      errors.phone = 'Enter a 10-digit phone number.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errors.password =
        'Password must contain at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword =
        'Please confirm your password.';
    } else if (
      formData.password !== formData.confirmPassword
    ) {
      errors.confirmPassword = 'Passwords do not match.';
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

  const result = await register(
    formData.name,
    formData.email,
    formData.password,
    formData.phone
  );

  if (!result.success) {
    setGeneralError(result.message);
    setIsLoading(false);
    return;
  }

  setIsLoading(false);
  navigate('/login');
}

  return (
    <AuthLayout
      image="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80"
      imageText="Fresh favourites, one tap away."
    >
      <div className="auth-card">
        <span className="auth-eyebrow">
          Join FoodieHub
        </span>

        <h1>Create Account</h1>

        <p className="auth-description">
          Register and start ordering your favourite meals.
        </p>

        {generalError && (
          <div className="auth-error" role="alert">
            {generalError}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="auth-form-group">
            <label htmlFor="name">
              Full Name
            </label>

            <div
              className={`input-wrapper ${
                fieldErrors.name ? 'input-error' : ''
              }`}
            >
              <FaUser className="input-icon" />

              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                autoComplete="name"
                disabled={isLoading}
              />
            </div>

            {fieldErrors.name && (
              <span className="field-error-message">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="auth-row">
            <div className="auth-form-group">
              <label htmlFor="email">
                Email
              </label>

              <div
                className={`input-wrapper ${
                  fieldErrors.email ? 'input-error' : ''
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
              <label htmlFor="phone">
                Phone Number
              </label>

              <div
                className={`input-wrapper ${
                  fieldErrors.phone ? 'input-error' : ''
                }`}
              >
                <FaPhone className="input-icon" />

                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="0771234567"
                  autoComplete="tel"
                  maxLength="10"
                  disabled={isLoading}
                />
              </div>

              {fieldErrors.phone && (
                <span className="field-error-message">
                  {fieldErrors.phone}
                </span>
              )}
            </div>
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">
              Password
            </label>

            <div
              className={`input-wrapper password-input-wrapper ${
                fieldErrors.password ? 'input-error' : ''
              }`}
            >
              <FaLock className="input-icon" />

              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                disabled={isLoading}
              />

              <button
                type="button"
                className="password-toggle-button"
                onClick={() =>
                  setShowPassword((currentValue) => !currentValue)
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

          <div className="auth-form-group">
            <label htmlFor="confirmPassword">
              Confirm Password
            </label>

            <div
              className={`input-wrapper password-input-wrapper ${
                fieldErrors.confirmPassword
                  ? 'input-error'
                  : ''
              }`}
            >
              <FaLock className="input-icon" />

              <input
                type={
                  showConfirmPassword
                    ? 'text'
                    : 'password'
                }
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                disabled={isLoading}
              />

              <button
                type="button"
                className="password-toggle-button"
                onClick={() =>
                  setShowConfirmPassword(
                    (currentValue) => !currentValue
                  )
                }
                disabled={isLoading}
                aria-label={
                  showConfirmPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showConfirmPassword ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>
            </div>

            {fieldErrors.confirmPassword && (
              <span className="field-error-message">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <FaSpinner className="button-spinner" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Register;