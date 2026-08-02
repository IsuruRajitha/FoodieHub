import {
  useEffect,
  useState,
} from 'react';

import {
  FaEnvelope,
  FaPhone,
  FaSave,
  FaUser,
} from 'react-icons/fa';

import {
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';

import {
  useAuth,
} from '../context/AuthContext';

function Profile() {
  const {
    user,
    updateCurrentUser,
  } = useAuth();

  const [profile, setProfile] =
    useState(null);

  const [formData, setFormData] =
    useState({
      name: '',
      phone: '',
    });

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState('');

  const [successMessage, setSuccessMessage] =
    useState('');

  useEffect(() => {
    if (user?.id) {
      loadProfile();
    }
  }, [user?.id]);

  async function loadProfile() {
    try {
      setIsLoading(true);
      setError('');

      const profileData =
        await getUserProfile(user.id);

      setProfile(profileData);

      setFormData({
        name: profileData.name || '',
        phone: profileData.phone || '',
      });
    } catch (loadError) {
      console.error(loadError);

      setError(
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

    setError('');
    setSuccessMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanedName =
      formData.name.trim();

    const cleanedPhone =
      formData.phone.trim();

    if (cleanedName.length < 2) {
      setError(
        'Name must contain at least 2 characters.'
      );

      return;
    }

    if (
      cleanedPhone &&
      cleanedPhone.length < 9
    ) {
      setError(
        'Please enter a valid phone number.'
      );

      return;
    }

    try {
      setIsSaving(true);
      setError('');
      setSuccessMessage('');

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

      setSuccessMessage(
        result.message ||
          'Profile updated successfully.'
      );
    } catch (saveError) {
      console.error(saveError);

      setError(
        saveError.message ||
          'Could not update your profile.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  function getInitial(name) {
    return name?.trim()?.charAt(0)?.toUpperCase() || 'U';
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

  if (isLoading) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="profile-message-card">
            <h2>Loading profile...</h2>

            <p>
              Please wait while we load your
              account details.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error && !profile) {
    return (
      <main className="profile-page">
        <div className="container">
          <div className="profile-message-card">
            <h2>
              Could not load profile
            </h2>

            <p>{error}</p>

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
            View and update your personal information.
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
                {profile?.role || 'customer'}
              </span>

              <span
                className={`profile-status-badge ${
                  Number(profile?.is_active) === 1
                    ? 'active'
                    : 'inactive'
                }`}
              >
                {Number(profile?.is_active) === 1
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
            </div>
          </aside>

          <div className="profile-form-card">
            <div className="profile-form-heading">
              <div>
                <span className="eyebrow">
                  Personal information
                </span>

                <h2>
                  Update your details
                </h2>
              </div>
            </div>

            {error && (
              <div className="profile-error-message">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="profile-success-message">
                {successMessage}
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
                    value={profile?.email || ''}
                    readOnly
                  />
                </div>

                <small>
                  Email cannot be changed from this page.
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
        </div>
      </section>
    </main>
  );
}

export default Profile;