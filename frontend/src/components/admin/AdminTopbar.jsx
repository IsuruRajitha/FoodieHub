import { useNavigate } from 'react-router-dom';
import { FaBell, FaSignOutAlt } from 'react-icons/fa';

import { useAuth } from '../../context/AuthContext';

function AdminTopbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="admin-topbar">
      <div>
        <p className="admin-topbar-label">
          Admin Panel
        </p>

        <h2>Welcome, {user?.name}</h2>
      </div>

      <div className="admin-topbar-actions">
        <button
          type="button"
          className="admin-icon-button"
          aria-label="Notifications"
        >
          <FaBell />
        </button>

        <div className="admin-profile">
          <div className="admin-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminTopbar;