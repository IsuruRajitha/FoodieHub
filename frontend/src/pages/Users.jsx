import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  FaExclamationTriangle,
  FaEye,
  FaSearch,
  FaTimes,
  FaTrashAlt,
  FaUserShield,
  FaUsers,
} from 'react-icons/fa';

import {
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserStatus,
} from '../../services/adminUserService';

function formatDate(dateValue) {
  if (!dateValue) {
    return '-';
  }

  const safeDateValue =
    dateValue.replace(' ', 'T');

  const date = new Date(safeDateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitial(name) {
  if (!name) {
    return 'U';
  }

  return name.trim().charAt(0).toUpperCase();
}

function Users() {
  const [users, setUsers] = useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [searchText, setSearchText] =
    useState('');

  const [roleFilter, setRoleFilter] =
    useState('all');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [
    selectedUser,
    setSelectedUser,
  ] = useState(null);

  const [
    isUpdatingStatus,
    setIsUpdatingStatus,
  ] = useState(false);

  const [
    statusMessage,
    setStatusMessage,
  ] = useState('');

  const [
    statusError,
    setStatusError,
  ] = useState('');

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState(null);

  const [
    isDeleting,
    setIsDeleting,
  ] = useState(false);

  const [
    deleteError,
    setDeleteError,
  ] = useState('');

  const [
    pageMessage,
    setPageMessage,
  ] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setIsLoading(true);
      setError('');

      const userData =
        await getAdminUsers();

      setUsers(
        Array.isArray(userData)
          ? userData
          : []
      );
    } catch (loadError) {
      console.error(loadError);

      setError(
        loadError.message ||
          'Could not load users.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function openUserModal(user) {
    setSelectedUser(user);
    setStatusMessage('');
    setStatusError('');
  }

  function closeUserModal() {
    if (isUpdatingStatus) {
      return;
    }

    setSelectedUser(null);
    setStatusMessage('');
    setStatusError('');
  }

  function openDeleteModal(user) {
    if (user.role === 'admin') {
      return;
    }

    setSelectedUser(null);
    setDeleteTarget(user);
    setDeleteError('');
  }

  function closeDeleteModal() {
    if (isDeleting) {
      return;
    }

    setDeleteTarget(null);
    setDeleteError('');
  }

  async function handleToggleUserStatus() {
    if (!selectedUser) {
      return;
    }

    if (selectedUser.role === 'admin') {
      setStatusError(
        'Admin accounts cannot be deactivated.'
      );

      return;
    }

    const newStatus =
      Number(selectedUser.is_active) === 1
        ? 0
        : 1;

    try {
      setIsUpdatingStatus(true);
      setStatusMessage('');
      setStatusError('');

      await updateAdminUserStatus(
        selectedUser.id,
        newStatus
      );

      const updatedUser = {
        ...selectedUser,
        is_active: newStatus,
      };

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          Number(user.id) ===
          Number(selectedUser.id)
            ? updatedUser
            : user
        )
      );

      setSelectedUser(updatedUser);

      setStatusMessage(
        newStatus === 1
          ? 'User activated successfully.'
          : 'User deactivated successfully.'
      );
    } catch (updateError) {
      console.error(updateError);

      setStatusError(
        updateError.message ||
          'Could not update user status.'
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDeleteUser() {
    if (!deleteTarget) {
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError('');
      setPageMessage('');

      const result = await deleteAdminUser(
        deleteTarget.id
      );

      setUsers((currentUsers) =>
        currentUsers.filter(
          (user) =>
            Number(user.id) !==
            Number(deleteTarget.id)
        )
      );

      setPageMessage(
        result.message ||
          'User deleted successfully.'
      );

      setDeleteTarget(null);
    } catch (removeError) {
      console.error(removeError);

      setDeleteError(
        removeError.message ||
          'Could not delete the user.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const searchValue = searchText
      .trim()
      .toLowerCase();

    return users.filter((user) => {
      const searchableText = [
        user.name,
        user.email,
        user.phone,
        user.role,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        !searchValue ||
        searchableText.includes(
          searchValue
        );

      const matchesRole =
        roleFilter === 'all' ||
        user.role === roleFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' &&
          Number(user.is_active) === 1) ||
        (statusFilter === 'inactive' &&
          Number(user.is_active) === 0);

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    searchText,
    roleFilter,
    statusFilter,
  ]);

  const customerCount = users.filter(
    (user) => user.role === 'customer'
  ).length;

  const adminCount = users.filter(
    (user) => user.role === 'admin'
  ).length;

  const activeCount = users.filter(
    (user) =>
      Number(user.is_active) === 1
  ).length;

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <p>User management</p>
          <h1>Users</h1>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={loadUsers}
          disabled={isLoading}
        >
          {isLoading
            ? 'Refreshing...'
            : 'Refresh Users'}
        </button>
      </div>

      {pageMessage && (
        <div className="admin-form-success admin-page-message">
          {pageMessage}
        </div>
      )}

      <div className="admin-user-summary-grid">
        <div className="admin-user-summary-card">
          <div className="admin-user-summary-icon">
            <FaUsers />
          </div>

          <div>
            <span>Total Users</span>
            <strong>{users.length}</strong>
          </div>
        </div>

        <div className="admin-user-summary-card">
          <div className="admin-user-summary-icon">
            <FaUsers />
          </div>

          <div>
            <span>Customers</span>
            <strong>{customerCount}</strong>
          </div>
        </div>

        <div className="admin-user-summary-card">
          <div className="admin-user-summary-icon">
            <FaUserShield />
          </div>

          <div>
            <span>Admins</span>
            <strong>{adminCount}</strong>
          </div>
        </div>

        <div className="admin-user-summary-card">
          <div className="admin-user-summary-icon">
            <FaUsers />
          </div>

          <div>
            <span>Active Users</span>
            <strong>{activeCount}</strong>
          </div>
        </div>
      </div>

      <div className="admin-panel-card">
        <div className="admin-user-toolbar">
          <div className="admin-search-box">
            <FaSearch />

            <input
              type="text"
              placeholder="Search name, email, phone or role..."
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />
          </div>

          <select
            className="admin-user-filter"
            value={roleFilter}
            onChange={(event) =>
              setRoleFilter(
                event.target.value
              )
            }
          >
            <option value="all">
              All Roles
            </option>
            <option value="customer">
              Customers
            </option>
            <option value="admin">
              Admins
            </option>
          </select>

          <select
            className="admin-user-filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            <option value="all">
              All Statuses
            </option>
            <option value="active">
              Active
            </option>
            <option value="inactive">
              Inactive
            </option>
          </select>

          <span className="admin-user-count">
            {filteredUsers.length} users
          </span>
        </div>

        {isLoading && (
          <div className="admin-table-message">
            Loading users...
          </div>
        )}

        {!isLoading && error && (
          <div className="admin-table-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadUsers}
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading &&
          !error &&
          filteredUsers.length === 0 && (
            <div className="admin-empty-users">
              <FaUsers />
              <h3>No users found</h3>
              <p>
                There are no users matching
                your search.
              </p>
            </div>
          )}

        {!isLoading &&
          !error &&
          filteredUsers.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-user-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map(
                    (user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-user-avatar">
                              {getInitial(
                                user.name
                              )}
                            </div>

                            <div>
                              <strong>
                                {user.name}
                              </strong>
                              <span>
                                {user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          {user.phone ||
                            'Not provided'}
                        </td>

                        <td>
                          <span
                            className={`admin-user-role ${user.role}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-user-status ${
                              Number(
                                user.is_active
                              ) === 1
                                ? 'active'
                                : 'inactive'
                            }`}
                          >
                            {Number(
                              user.is_active
                            ) === 1
                              ? 'Active'
                              : 'Inactive'}
                          </span>
                        </td>

                        <td>
                          {formatDate(
                            user.created_at
                          )}
                        </td>

                        <td>
                          <div className="admin-user-actions">
                            <button
                              type="button"
                              className="admin-view-button"
                              onClick={() =>
                                openUserModal(
                                  user
                                )
                              }
                            >
                              <FaEye />
                              View
                            </button>

                            {user.role !==
                              'admin' && (
                              <button
                                type="button"
                                className="admin-user-delete-button"
                                onClick={() =>
                                  openDeleteModal(
                                    user
                                  )
                                }
                                title="Delete user"
                              >
                                <FaTrashAlt />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onMouseDown={closeUserModal}
        >
          <div
            className="admin-user-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-heading">
              <div>
                <p>User details</p>
                <h2>{selectedUser.name}</h2>
              </div>

              <button
                type="button"
                onClick={closeUserModal}
                disabled={isUpdatingStatus}
                aria-label="Close user details"
              >
                <FaTimes />
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-user-profile-avatar">
                {getInitial(
                  selectedUser.name
                )}
              </div>

              <div>
                <h3>{selectedUser.name}</h3>
                <p>{selectedUser.email}</p>

                <div className="admin-user-profile-badges">
                  <span
                    className={`admin-user-role ${selectedUser.role}`}
                  >
                    {selectedUser.role}
                  </span>

                  <span
                    className={`admin-user-status ${
                      Number(
                        selectedUser.is_active
                      ) === 1
                        ? 'active'
                        : 'inactive'
                    }`}
                  >
                    {Number(
                      selectedUser.is_active
                    ) === 1
                      ? 'Active'
                      : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="admin-user-detail-list">
              <div className="admin-detail-row">
                <span>User ID</span>
                <strong>
                  {selectedUser.id}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Name</span>
                <strong>
                  {selectedUser.name}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Email</span>
                <strong>
                  {selectedUser.email}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Phone</span>
                <strong>
                  {selectedUser.phone ||
                    'Not provided'}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Role</span>
                <strong>
                  {selectedUser.role}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Status</span>
                <strong>
                  {Number(
                    selectedUser.is_active
                  ) === 1
                    ? 'Active'
                    : 'Inactive'}
                </strong>
              </div>

              <div className="admin-detail-row">
                <span>Registered</span>
                <strong>
                  {formatDate(
                    selectedUser.created_at
                  )}
                </strong>
              </div>
            </div>

            <div className="admin-user-status-control">
              <div>
                <span>Account Status</span>
                <strong>
                  {Number(
                    selectedUser.is_active
                  ) === 1
                    ? 'Active'
                    : 'Inactive'}
                </strong>
              </div>

              {selectedUser.role !==
                'admin' && (
                <button
                  type="button"
                  className={
                    Number(
                      selectedUser.is_active
                    ) === 1
                      ? 'admin-danger-button'
                      : 'admin-primary-button'
                  }
                  onClick={
                    handleToggleUserStatus
                  }
                  disabled={isUpdatingStatus}
                >
                  {isUpdatingStatus
                    ? 'Updating...'
                    : Number(
                          selectedUser.is_active
                        ) === 1
                      ? 'Deactivate User'
                      : 'Activate User'}
                </button>
              )}
            </div>

            {selectedUser.role ===
              'admin' && (
              <div className="admin-user-protected-note">
                Admin accounts are protected
                and cannot be deactivated or
                deleted.
              </div>
            )}

            {statusError && (
              <div className="admin-form-error">
                {statusError}
              </div>
            )}

            {statusMessage && (
              <div className="admin-form-success">
                {statusMessage}
              </div>
            )}

            <div className="admin-modal-actions admin-user-modal-actions">
              {selectedUser.role !==
                'admin' && (
                <button
                  type="button"
                  className="admin-danger-button"
                  onClick={() =>
                    openDeleteModal(
                      selectedUser
                    )
                  }
                  disabled={isUpdatingStatus}
                >
                  <FaTrashAlt />
                  Delete User
                </button>
              )}

              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeUserModal}
                disabled={isUpdatingStatus}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          onMouseDown={closeDeleteModal}
        >
          <div
            className="admin-delete-user-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-delete-user-icon">
              <FaExclamationTriangle />
            </div>

            <h2>Delete User?</h2>

            <p>
              You are about to permanently
              delete{' '}
              <strong>
                {deleteTarget.name}
              </strong>
              .
            </p>

            <p className="admin-delete-warning">
              This action cannot be undone.
              Users with existing orders cannot
              be deleted.
            </p>

            {deleteError && (
              <div className="admin-form-error">
                {deleteError}
              </div>
            )}

            <div className="admin-delete-user-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-danger-button"
                onClick={handleDeleteUser}
                disabled={isDeleting}
              >
                {isDeleting
                  ? 'Deleting...'
                  : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Users;