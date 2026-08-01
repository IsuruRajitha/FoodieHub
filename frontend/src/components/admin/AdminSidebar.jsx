import { NavLink } from 'react-router-dom';

import {
  FaChartPie,
  FaHamburger,
  FaReceipt,
  FaUsers,
  FaEnvelope,
  FaHome,
} from 'react-icons/fa';

function AdminSidebar() {
  function getLinkClass({ isActive }) {
    return isActive
      ? 'admin-sidebar-link active'
      : 'admin-sidebar-link';
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <span>Foodie</span>
        <strong>Hub</strong>
      </div>

      <nav className="admin-sidebar-nav">
        <NavLink
          to="/admin"
          end
          className={getLinkClass}
        >
          <FaChartPie />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/foods"
          className={getLinkClass}
        >
          <FaHamburger />
          <span>Foods</span>
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={getLinkClass}
        >
          <FaReceipt />
          <span>Orders</span>
        </NavLink>

        <NavLink
          to="/admin/users"
          className={getLinkClass}
        >
          <FaUsers />
          <span>Users</span>
        </NavLink>

        <NavLink
          to="/admin/messages"
          className={getLinkClass}
        >
          <FaEnvelope />
          <span>Messages</span>
        </NavLink>
      </nav>

      <NavLink
        to="/"
        className="admin-sidebar-home"
      >
        <FaHome />
        <span>Customer Website</span>
      </NavLink>
    </aside>
  );
}

export default AdminSidebar;