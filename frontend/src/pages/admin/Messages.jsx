import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  FaEnvelope,
  FaEnvelopeOpen,
  FaEye,
  FaReply,
  FaSearch,
  FaTimes,
  FaTrashAlt,
} from 'react-icons/fa';

import {
  deleteAdminMessage,
  getAdminMessages,
  updateAdminMessageStatus,
} from '../../services/adminMessageService';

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

function formatStatus(status) {
  const statusLabels = {
    new: 'New',
    read: 'Read',
    replied: 'Replied',
  };

  return statusLabels[status] || status;
}

function Messages() {
  const [messages, setMessages] =
    useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [searchText, setSearchText] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [
    selectedMessage,
    setSelectedMessage,
  ] = useState(null);

  const [
    selectedStatus,
    setSelectedStatus,
  ] = useState('');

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
    loadMessages();
  }, []);

  async function loadMessages() {
    try {
      setIsLoading(true);
      setError('');

      const messageData =
        await getAdminMessages();

      setMessages(
        Array.isArray(messageData)
          ? messageData
          : []
      );
    } catch (loadError) {
      console.error(loadError);

      setError(
        loadError.message ||
          'Could not load messages.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function openMessageModal(message) {
    let openedMessage = message;

    setStatusMessage('');
    setStatusError('');

    if (message.status === 'new') {
      try {
        await updateAdminMessageStatus(
          message.id,
          'read'
        );

        openedMessage = {
          ...message,
          status: 'read',
        };

        setMessages((currentMessages) =>
          currentMessages.map(
            (currentMessage) =>
              Number(currentMessage.id) ===
              Number(message.id)
                ? openedMessage
                : currentMessage
          )
        );
      } catch (updateError) {
        console.error(updateError);
      }
    }

    setSelectedMessage(openedMessage);
    setSelectedStatus(
      openedMessage.status
    );
  }

  function closeMessageModal() {
    if (isUpdatingStatus) {
      return;
    }

    setSelectedMessage(null);
    setSelectedStatus('');
    setStatusMessage('');
    setStatusError('');
  }

  function openDeleteModal(message) {
    setSelectedMessage(null);
    setDeleteTarget(message);
    setDeleteError('');
  }

  function closeDeleteModal() {
    if (isDeleting) {
      return;
    }

    setDeleteTarget(null);
    setDeleteError('');
  }

  async function handleUpdateStatus() {
    if (!selectedMessage) {
      return;
    }

    if (
      selectedStatus ===
      selectedMessage.status
    ) {
      setStatusError(
        'Please select a different status.'
      );

      return;
    }

    try {
      setIsUpdatingStatus(true);
      setStatusMessage('');
      setStatusError('');

      await updateAdminMessageStatus(
        selectedMessage.id,
        selectedStatus
      );

      const updatedMessage = {
        ...selectedMessage,
        status: selectedStatus,
      };

      setMessages((currentMessages) =>
        currentMessages.map(
          (message) =>
            Number(message.id) ===
            Number(selectedMessage.id)
              ? updatedMessage
              : message
        )
      );

      setSelectedMessage(updatedMessage);

      setStatusMessage(
        'Message status updated successfully.'
      );
    } catch (updateError) {
      console.error(updateError);

      setStatusError(
        updateError.message ||
          'Could not update message status.'
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDeleteMessage() {
    if (!deleteTarget) {
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError('');
      setPageMessage('');

      const result =
        await deleteAdminMessage(
          deleteTarget.id
        );

      setMessages((currentMessages) =>
        currentMessages.filter(
          (message) =>
            Number(message.id) !==
            Number(deleteTarget.id)
        )
      );

      setPageMessage(
        result.message ||
          'Message deleted successfully.'
      );

      setDeleteTarget(null);
    } catch (removeError) {
      console.error(removeError);

      setDeleteError(
        removeError.message ||
          'Could not delete the message.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const filteredMessages =
    useMemo(() => {
      const searchValue = searchText
        .trim()
        .toLowerCase();

      return messages.filter(
        (message) => {
          const searchableText = [
            message.name,
            message.email,
            message.phone,
            message.subject,
            message.message,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          const matchesSearch =
            !searchValue ||
            searchableText.includes(
              searchValue
            );

          const matchesStatus =
            statusFilter === 'all' ||
            message.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      messages,
      searchText,
      statusFilter,
    ]);

  const newCount = messages.filter(
    (message) =>
      message.status === 'new'
  ).length;

  const readCount = messages.filter(
    (message) =>
      message.status === 'read'
  ).length;

  const repliedCount = messages.filter(
    (message) =>
      message.status === 'replied'
  ).length;

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <p>Customer communication</p>
          <h1>Messages</h1>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={loadMessages}
          disabled={isLoading}
        >
          {isLoading
            ? 'Refreshing...'
            : 'Refresh Messages'}
        </button>
      </div>

      {pageMessage && (
        <div className="admin-form-success admin-page-message">
          {pageMessage}
        </div>
      )}

      <div className="admin-message-summary-grid">
        <div className="admin-message-summary-card">
          <div className="admin-message-summary-icon">
            <FaEnvelope />
          </div>

          <div>
            <span>Total Messages</span>
            <strong>
              {messages.length}
            </strong>
          </div>
        </div>

        <div className="admin-message-summary-card">
          <div className="admin-message-summary-icon new">
            <FaEnvelope />
          </div>

          <div>
            <span>New</span>
            <strong>{newCount}</strong>
          </div>
        </div>

        <div className="admin-message-summary-card">
          <div className="admin-message-summary-icon read">
            <FaEnvelopeOpen />
          </div>

          <div>
            <span>Read</span>
            <strong>{readCount}</strong>
          </div>
        </div>

        <div className="admin-message-summary-card">
          <div className="admin-message-summary-icon replied">
            <FaReply />
          </div>

          <div>
            <span>Replied</span>
            <strong>
              {repliedCount}
            </strong>
          </div>
        </div>
      </div>

      <div className="admin-panel-card">
        <div className="admin-message-toolbar">
          <div className="admin-search-box">
            <FaSearch />

            <input
              type="text"
              placeholder="Search name, email, subject or message..."
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />
          </div>

          <select
            className="admin-message-filter"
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

            <option value="new">
              New
            </option>

            <option value="read">
              Read
            </option>

            <option value="replied">
              Replied
            </option>
          </select>

          <span className="admin-message-count">
            {filteredMessages.length}{' '}
            messages
          </span>
        </div>

        {isLoading && (
          <div className="admin-table-message">
            Loading messages...
          </div>
        )}

        {!isLoading && error && (
          <div className="admin-table-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadMessages}
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading &&
          !error &&
          filteredMessages.length === 0 && (
            <div className="admin-empty-messages">
              <FaEnvelope />

              <h3>No messages found</h3>

              <p>
                There are no messages
                matching your search.
              </p>
            </div>
          )}

        {!isLoading &&
          !error &&
          filteredMessages.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-message-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Received</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMessages.map(
                    (message) => (
                      <tr
                        key={message.id}
                        className={
                          message.status ===
                          'new'
                            ? 'admin-message-unread-row'
                            : ''
                        }
                      >
                        <td>
                          <div className="admin-message-sender">
                            <strong>
                              {message.name}
                            </strong>

                            <span>
                              {message.email}
                            </span>

                            <small>
                              {message.phone ||
                                'No phone'}
                            </small>
                          </div>
                        </td>

                        <td>
                          <div className="admin-message-subject">
                            <strong>
                              {
                                message.subject
                              }
                            </strong>

                            <span>
                              {message.message}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-message-status ${message.status}`}
                          >
                            {formatStatus(
                              message.status
                            )}
                          </span>
                        </td>

                        <td>
                          {formatDate(
                            message.created_at
                          )}
                        </td>

                        <td>
                          <div className="admin-message-actions">
                            <button
                              type="button"
                              className="admin-view-button"
                              onClick={() =>
                                openMessageModal(
                                  message
                                )
                              }
                            >
                              <FaEye />
                              View
                            </button>

                            <button
                              type="button"
                              className="admin-message-delete-button"
                              onClick={() =>
                                openDeleteModal(
                                  message
                                )
                              }
                              title="Delete message"
                            >
                              <FaTrashAlt />
                            </button>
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

      {selectedMessage && (
        <div
          className="admin-modal-overlay"
          onMouseDown={
            closeMessageModal
          }
        >
          <div
            className="admin-message-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-heading">
              <div>
                <p>Message details</p>

                <h2>
                  {
                    selectedMessage.subject
                  }
                </h2>
              </div>

              <button
                type="button"
                onClick={
                  closeMessageModal
                }
                disabled={
                  isUpdatingStatus
                }
                aria-label="Close message"
              >
                <FaTimes />
              </button>
            </div>

            <div className="admin-message-contact-card">
              <div>
                <span>Name</span>
                <strong>
                  {
                    selectedMessage.name
                  }
                </strong>
              </div>

              <div>
                <span>Email</span>
                <strong>
                  {
                    selectedMessage.email
                  }
                </strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>
                  {selectedMessage.phone ||
                    'Not provided'}
                </strong>
              </div>

              <div>
                <span>Received</span>
                <strong>
                  {formatDate(
                    selectedMessage.created_at
                  )}
                </strong>
              </div>
            </div>

            <div className="admin-message-content">
              <span>Subject</span>

              <h3>
                {
                  selectedMessage.subject
                }
              </h3>

              <span>Message</span>

              <p>
                {
                  selectedMessage.message
                }
              </p>
            </div>

            <div className="admin-message-status-editor">
              <div>
                <label htmlFor="message-status">
                  Message Status
                </label>

                <select
                  id="message-status"
                  value={selectedStatus}
                  onChange={(event) => {
                    setSelectedStatus(
                      event.target.value
                    );

                    setStatusMessage('');
                    setStatusError('');
                  }}
                  disabled={
                    isUpdatingStatus
                  }
                >
                  <option value="new">
                    New
                  </option>

                  <option value="read">
                    Read
                  </option>

                  <option value="replied">
                    Replied
                  </option>
                </select>
              </div>

              <button
                type="button"
                className="admin-primary-button"
                onClick={
                  handleUpdateStatus
                }
                disabled={
                  isUpdatingStatus ||
                  selectedStatus ===
                    selectedMessage.status
                }
              >
                {isUpdatingStatus
                  ? 'Updating...'
                  : 'Update Status'}
              </button>
            </div>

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

            <div className="admin-modal-actions admin-message-modal-actions">
              <button
                type="button"
                className="admin-danger-button"
                onClick={() =>
                  openDeleteModal(
                    selectedMessage
                  )
                }
                disabled={
                  isUpdatingStatus
                }
              >
                <FaTrashAlt />
                Delete Message
              </button>

              <button
                type="button"
                className="admin-secondary-button"
                onClick={
                  closeMessageModal
                }
                disabled={
                  isUpdatingStatus
                }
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
          onMouseDown={
            closeDeleteModal
          }
        >
          <div
            className="admin-delete-message-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-delete-message-icon">
              <FaTrashAlt />
            </div>

            <h2>Delete Message?</h2>

            <p>
              Delete the message from{' '}
              <strong>
                {deleteTarget.name}
              </strong>
              ?
            </p>

            <p className="admin-delete-warning">
              This action cannot be undone.
            </p>

            {deleteError && (
              <div className="admin-form-error">
                {deleteError}
              </div>
            )}

            <div className="admin-delete-message-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={
                  closeDeleteModal
                }
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-danger-button"
                onClick={
                  handleDeleteMessage
                }
                disabled={isDeleting}
              >
                {isDeleting
                  ? 'Deleting...'
                  : 'Delete Message'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Messages;