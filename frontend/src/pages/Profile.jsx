import {
  useEffect,
  useState,
} from 'react';

import {
  useNavigate,
} from 'react-router-dom';

import {
  FaBoxOpen,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaKey,
  FaLock,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaPhone,
  FaSave,
  FaShoppingBag,
  FaTimesCircle,
  FaUser,
} from 'react-icons/fa';

import {
  changePassword,
  getProfileStats,
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';

import {
  useAuth,
} from '../context/AuthContext';

function Profile() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    updateCurrentUser,
  } = useAuth();

  const [profile, setProfile] =
    useState(null);

  const [stats, setStats] =
    useState({
      total_orders: 0,
      pending_orders: 0,
      preparing_orders: 0,
      delivered_orders: 0,
      cancelled_orders: 0,
      total_spent: 0,
    });

  const [formData, setFormData] =
    useState({
      name: '',
      phone: '',
    });

  const [
    passwordData,
    setPasswordData,
  ] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [
    isChangingPassword,
    setIsChangingPassword,
  ] = useState(false);

  const [profileError, setProfileError] =
    useState('');

  const [
    profileSuccess,
    setProfileSuccess,
  ] = useState('');

  const [
    passwordError,
    setPasswordError,
  ] = useState('');

  const [
    passwordSuccess,
    setPasswordSuccess,
  ] = useState('');

  const [statsError, setStatsError] =
    useState('');

  useEffect(() => {
    if (user?.id) {
      loadProfile();
    }
  }, [user?.id]);

  async function loadProfile() {
    try {
      setIsLoading(true);
      setProfileError('');
      setStatsError('');

      const [
        profileData,
        profileStats,
      ] = await Promise.all([
        getUserProfile(user.id),
        getProfileStats(user.id),
      ]);

      setProfile(profileData);

      setStats({
        total_orders: Number(
          profileStats.total_orders || 0
        ),

        pending_orders: Number(
          profileStats.pending_orders || 0
        ),

        preparing_orders: Number(
          profileStats.preparing_orders || 0
        ),

        delivered_orders: Number(
          profileStats.delivered_orders || 0
        ),

        cancelled_orders: Number(
          profileStats.cancelled_orders || 0
        ),

        total_spent: Number(
          profileStats.total_spent || 0
        ),
      });

      setFormData({
        name: profileData.name || '',
        phone: profileData.phone || '',
      });
    } catch (loadError) {
      console.error(loadError);

      setProfileError(
        loadError.message ||
          'Could not load your profile.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setProfileError('');
    setProfileSuccess('');
  }

  function handlePasswordChange(event) {
    const { name, value } =
      event.target;

    setPasswordData(
      (currentData) => ({
        ...currentData,
        [name]: value,
      })
    );

    setPasswordError('');
    setPasswordSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanedName =
      formData.name.trim();

    const cleanedPhone =
      formData.phone.trim();

    if (cleanedName.length < 2) {
      setProfileError(
        'Name must contain at least 2 characters.'
      );

      return;
    }

    if (
      cleanedPhone &&
      cleanedPhone.length < 9
    ) {
      setProfileError(
        'Please enter a valid phone number.'
      );

      return;
    }

    try {
      setIsSaving(true);
      setProfileError('');
      setProfileSuccess('');

      const result =
        await updateUserProfile(
          user.id,
          cleanedName,
          cleanedPhone
        );

      setProfile(result.user);

      setFormData({
        name: result.user.name || '',
        phone: result.user.phone || '',
      });

      updateCurrentUser(result.user);

      setProfileSuccess(
        result.message ||
          'Profile updated successfully.'
      );
    } catch (saveError) {
      console.error(saveError);

      setProfileError(
        saveError.message ||
          'Could not update your profile.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(
    event
  ) {
    event.preventDefault();

    const currentPassword =
      passwordData.currentPassword;

    const newPassword =
      passwordData.newPassword;

    const confirmPassword =
      passwordData.confirmPassword;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setPasswordError(
        'Please complete all password fields.'
      );

      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(
        'New password must contain at least 6 characters.'
      );

      return;
    }

    if (
      newPassword !== confirmPassword
    ) {
      setPasswordError(
        'New password and confirmation do not match.'
      );

      return;
    }

    if (
      currentPassword === newPassword
    ) {
      setPasswordError(
        'New password must be different from the current password.'
      );

      return;
    }

    try {
      setIsChangingPassword(true);
      setPasswordError('');
      setPasswordSuccess('');

      const result =
        await changePassword(
          user.id,
          currentPassword,
          newPassword,
          confirmPassword
        );

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setPasswordSuccess(
        result.message ||
          'Password changed successfully.'
      );
    } catch (changeError) {
      console.error(changeError);

      setPasswordError(
        changeError.message ||
          'Could not change your password.'
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  function getInitial(name) {
    return (
      name
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() || 'U'
    );
  }

  function formatDate(dateValue) {
    if (!dateValue) {
      return 'Not available';
    }

    const safeDateValue =
      dateValue.replace(' ', 'T');

    const date =
      new Date(safeDateValue);

    if (
      Number.isNaN(date.getTime())
    ) {
      return dateValue;
    }

    return date.toLocaleDateString(
      'en-LK',
      {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
      }
    );
  }

  function formatMoney(value) {
    return Number(
      value || 0
    ).toLocaleString('en-LK', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  if (isLoading) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="profile-message-card">
            <h2>Loading profile...</h2>

            <p>
              Please wait while we load
              your account details.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (profileError && !profile) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="profile-message-card">
            <h2>
              Could not load profile
            </h2>

            <p>{profileError}</p>

            <button
              type="button"
              className="btn btn-primary"
              onClick={loadProfile}
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <section className="profile-hero">
        <div className="container">
          <span className="eyebrow">
            My account
          </span>

          <h1>My Profile</h1>

          <p>
            View and update your personal
            information, security, and
            order activity.
          </p>
        </div>
      </section>

      <section className="profile-content">
        <div className="container profile-layout">
          <aside className="profile-summary-card">
            <div className="profile-avatar">
              {getInitial(profile?.name)}
            </div>

            <h2>{profile?.name}</h2>

            <p>{profile?.email}</p>

            <div className="profile-badges">
              <span className="profile-role-badge">
                {profile?.role ||
                  'customer'}
              </span>

              <span
                className={`profile-status-badge ${
                  Number(
                    profile?.is_active
                  ) === 1
                    ? 'active'
                    : 'inactive'
                }`}
              >
                {Number(
                  profile?.is_active
                ) === 1
                  ? 'Active'
                  : 'Inactive'}
              </span>
            </div>

            <div className="profile-summary-details">
              <div>
                <span>Joined</span>

                <strong>
                  {formatDate(
                    profile?.created_at
                  )}
                </strong>
              </div>

              <div>
                <span>User ID</span>

                <strong>
                  #{profile?.id}
                </strong>
              </div>

              <div>
                <span>Total Orders</span>

                <strong>
                  {stats.total_orders}
                </strong>
              </div>
            </div>
          </aside>

          <div className="profile-main-content">
            <div className="profile-form-card">
              <div className="profile-form-heading">
                <span className="eyebrow">
                  My activity
                </span>

                <h2>Order Statistics</h2>

                <p>
                  A summary of your FoodieHub
                  order activity.
                </p>
              </div>

              {statsError && (
                <div className="profile-error-message">
                  {statsError}
                </div>
              )}

              <div className="profile-stats-grid">
                <div className="profile-stat-card">
                  <div className="profile-stat-icon">
                    <FaShoppingBag />
                  </div>

                  <h3>
                    {stats.total_orders}
                  </h3>

                  <span>Total Orders</span>
                </div>

                <div className="profile-stat-card">
                  <div className="profile-stat-icon pending">
                    <FaClock />
                  </div>

                  <h3>
                    {stats.pending_orders}
                  </h3>

                  <span>Pending</span>
                </div>

                <div className="profile-stat-card">
                  <div className="profile-stat-icon preparing">
                    <FaBoxOpen />
                  </div>

                  <h3>
                    {stats.preparing_orders}
                  </h3>

                  <span>Preparing</span>
                </div>

                <div className="profile-stat-card">
                  <div className="profile-stat-icon delivered">
                    <FaCheckCircle />
                  </div>

                  <h3>
                    {stats.delivered_orders}
                  </h3>

                  <span>Delivered</span>
                </div>

                <div className="profile-stat-card">
                  <div className="profile-stat-icon cancelled">
                    <FaTimesCircle />
                  </div>

                  <h3>
                    {stats.cancelled_orders}
                  </h3>

                  <span>Cancelled</span>
                </div>

                <div className="profile-stat-card profile-stat-money">
                  <div className="profile-stat-icon spent">
                    <FaMoneyBillWave />
                  </div>

                  <h3>
                    LKR{' '}
                    {formatMoney(
                      stats.total_spent
                    )}
                  </h3>

                  <span>Total Spent</span>
                </div>
              </div>
            </div>

            <div className="profile-form-card">
              <div className="profile-form-heading">
                <span className="eyebrow">
                  Personal information
                </span>

                <h2>
                  Update your details
                </h2>
              </div>

              {profileError && (
                <div className="profile-error-message">
                  {profileError}
                </div>
              )}

              {profileSuccess && (
                <div className="profile-success-message">
                  {profileSuccess}
                </div>
              )}

              <form
                className="profile-form"
                onSubmit={handleSubmit}
              >
                <div className="profile-form-group">
                  <label htmlFor="profile-name">
                    Full Name
                  </label>

                  <div className="profile-input-wrapper">
                    <FaUser />

                    <input
                      type="text"
                      id="profile-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSaving}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="profile-email">
                    Email Address
                  </label>

                  <div className="profile-input-wrapper readonly">
                    <FaEnvelope />

                    <input
                      type="email"
                      id="profile-email"
                      value={
                        profile?.email || ''
                      }
                      readOnly
                    />
                  </div>

                  <small>
                    Email cannot be changed
                    from this page.
                  </small>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="profile-phone">
                    Phone Number
                  </label>

                  <div className="profile-input-wrapper">
                    <FaPhone />

                    <input
                      type="text"
                      id="profile-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={isSaving}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={isSaving}
                >
                  <FaSave />

                  {isSaving
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="profile-form-card profile-password-card">
              <div className="profile-form-heading">
                <span className="eyebrow">
                  Account security
                </span>

                <h2>Change Password</h2>

                <p>
                  Use a strong password
                  that you do not use
                  anywhere else.
                </p>
              </div>

              {passwordError && (
                <div className="profile-error-message">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="profile-success-message">
                  {passwordSuccess}
                </div>
              )}

              <form
                className="profile-form"
                onSubmit={
                  handlePasswordSubmit
                }
              >
                <div className="profile-form-group">
                  <label htmlFor="current-password">
                    Current Password
                  </label>

                  <div className="profile-input-wrapper">
                    <FaLock />

                    <input
                      type="password"
                      id="current-password"
                      name="currentPassword"
                      value={
                        passwordData.currentPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      disabled={
                        isChangingPassword
                      }
                      autoComplete="current-password"
                      placeholder="Enter current password"
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="new-password">
                    New Password
                  </label>

                  <div className="profile-input-wrapper">
                    <FaKey />

                    <input
                      type="password"
                      id="new-password"
                      name="newPassword"
                      value={
                        passwordData.newPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      disabled={
                        isChangingPassword
                      }
                      autoComplete="new-password"
                      placeholder="Enter new password"
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="confirm-password">
                    Confirm New Password
                  </label>

                  <div className="profile-input-wrapper">
                    <FaKey />

                    <input
                      type="password"
                      id="confirm-password"
                      name="confirmPassword"
                      value={
                        passwordData.confirmPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      disabled={
                        isChangingPassword
                      }
                      autoComplete="new-password"
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={
                    isChangingPassword
                  }
                >
                  <FaLock />

                  {isChangingPassword
                    ? 'Changing...'
                    : 'Change Password'}
                </button>
              </form>
            </div>

            <div className="profile-form-card profile-logout-card">
              <div className="profile-form-heading">
                <span className="eyebrow">
                  Account
                </span>

                <h2>Sign Out</h2>

                <p>
                  Sign out of your FoodieHub
                  account safely. You will need
                  to sign in again to access
                  your profile and orders.
                </p>
              </div>

              <button
                type="button"
                className="profile-logout-button"
                onClick={handleLogout}
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Profile;