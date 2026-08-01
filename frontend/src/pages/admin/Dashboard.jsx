import {
  useEffect,
  useState,
} from 'react';

import {
  FaBoxOpen,
  FaClock,
  FaMoneyBillWave,
  FaShoppingBag,
  FaTruck,
  FaUsers,
  FaUtensils,
} from 'react-icons/fa';

import {
  getAdminDashboardStats,
} from '../../services/adminDashboardService';

function formatMoney(value) {
  return Number(value || 0).toLocaleString(
    'en-LK',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}

function Dashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_foods: 0,
    available_foods: 0,
    total_orders: 0,
    pending_orders: 0,
    preparing_orders: 0,
    delivered_orders: 0,
    total_revenue: 0,
    today_orders: 0,
    today_revenue: 0,
  });

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  useEffect(() => {
    loadDashboardStats();
  }, []);

  async function loadDashboardStats() {
    try {
      setIsLoading(true);
      setError('');

      const dashboardStats =
        await getAdminDashboardStats();

      setStats(dashboardStats);
    } catch (loadError) {
      console.error(loadError);

      setError(
        loadError.message ||
          'Could not load dashboard statistics.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <p>Overview</p>
          <h1>Dashboard</h1>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={loadDashboardStats}
          disabled={isLoading}
        >
          {isLoading
            ? 'Refreshing...'
            : 'Refresh Data'}
        </button>
      </div>

      {error && (
        <div className="admin-dashboard-error">
          <p>{error}</p>

          <button
            type="button"
            onClick={loadDashboardStats}
          >
            Try Again
          </button>
        </div>
      )}

      <div className="admin-dashboard-stats-grid">
        <div className="admin-dashboard-stat-card">
          <div className="admin-dashboard-stat-icon">
            <FaUsers />
          </div>

          <div>
            <span>Total Users</span>

            <strong>
              {isLoading
                ? '...'
                : stats.total_users}
            </strong>

            <small>
              Registered customers
            </small>
          </div>
        </div>

        <div className="admin-dashboard-stat-card">
          <div className="admin-dashboard-stat-icon">
            <FaUtensils />
          </div>

          <div>
            <span>Total Foods</span>

            <strong>
              {isLoading
                ? '...'
                : stats.total_foods}
            </strong>

            <small>
              {stats.available_foods}{' '}
              available
            </small>
          </div>
        </div>

        <div className="admin-dashboard-stat-card">
          <div className="admin-dashboard-stat-icon">
            <FaShoppingBag />
          </div>

          <div>
            <span>Total Orders</span>

            <strong>
              {isLoading
                ? '...'
                : stats.total_orders}
            </strong>

            <small>
              {stats.today_orders}{' '}
              today
            </small>
          </div>
        </div>

        <div className="admin-dashboard-stat-card">
          <div className="admin-dashboard-stat-icon">
            <FaMoneyBillWave />
          </div>

          <div>
            <span>Total Revenue</span>

            <strong>
              {isLoading
                ? '...'
                : `LKR ${formatMoney(
                    stats.total_revenue
                  )}`}
            </strong>

            <small>
              Delivered orders only
            </small>
          </div>
        </div>
      </div>

      <div className="admin-dashboard-secondary-grid">
        <div className="admin-dashboard-status-card">
          <div className="admin-dashboard-status-heading">
            <div className="admin-dashboard-status-icon pending">
              <FaClock />
            </div>

            <span>Pending Orders</span>
          </div>

          <strong>
            {isLoading
              ? '...'
              : stats.pending_orders}
          </strong>
        </div>

        <div className="admin-dashboard-status-card">
          <div className="admin-dashboard-status-heading">
            <div className="admin-dashboard-status-icon preparing">
              <FaBoxOpen />
            </div>

            <span>Preparing Orders</span>
          </div>

          <strong>
            {isLoading
              ? '...'
              : stats.preparing_orders}
          </strong>
        </div>

        <div className="admin-dashboard-status-card">
          <div className="admin-dashboard-status-heading">
            <div className="admin-dashboard-status-icon delivered">
              <FaTruck />
            </div>

            <span>Delivered Orders</span>
          </div>

          <strong>
            {isLoading
              ? '...'
              : stats.delivered_orders}
          </strong>
        </div>
      </div>

      <div className="admin-dashboard-info-grid">
        <div className="admin-panel-card admin-dashboard-info-card">
          <div>
            <p>Today's Orders</p>

            <h2>
              {isLoading
                ? '...'
                : stats.today_orders}
            </h2>

            <span>
              Orders received today
            </span>
          </div>

          <FaShoppingBag />
        </div>

        <div className="admin-panel-card admin-dashboard-info-card">
          <div>
            <p>Today's Revenue</p>

            <h2>
              {isLoading
                ? '...'
                : `LKR ${formatMoney(
                    stats.today_revenue
                  )}`}
            </h2>

            <span>
              Revenue from delivered orders today
            </span>
          </div>

          <FaMoneyBillWave />
        </div>
      </div>
    </section>
  );
}

export default Dashboard;