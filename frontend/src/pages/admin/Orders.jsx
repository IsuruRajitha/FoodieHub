import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  FaBoxOpen,
  FaEye,
  FaSearch,
  FaTimes,
} from 'react-icons/fa';

import {
  getAdminOrders,
  updateAdminOrderStatus,
} from '../../services/adminOrderService';

const statusOptions = [
  {
    value: 'all',
    label: 'All Orders',
  },
  {
    value: 'pending',
    label: 'Pending',
  },
  {
    value: 'confirmed',
    label: 'Confirmed',
  },
  {
    value: 'preparing',
    label: 'Preparing',
  },
  {
    value: 'out_for_delivery',
    label: 'Out for Delivery',
  },
  {
    value: 'delivered',
    label: 'Delivered',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
  },
];

function formatMoney(value) {
  return Number(value || 0).toLocaleString(
    'en-LK',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}

function formatStatus(status) {
  const statusNames = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    out_for_delivery:
      'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };

  return statusNames[status] || status;
}

function formatPaymentMethod(method) {
  const paymentMethods = {
    cash_on_delivery:
      'Cash on Delivery',
    card: 'Card',
  };

  return paymentMethods[method] || method;
}

function formatPaymentStatus(status) {
  const paymentStatuses = {
    pending: 'Pending',
    paid: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded',
  };

  return (
    paymentStatuses[status] || status
  );
}

function formatOrderDate(dateValue) {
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

function Orders() {
  const [orders, setOrders] =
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
    selectedOrder,
    setSelectedOrder,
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
    statusUpdateError,
    setStatusUpdateError,
  ] = useState('');

  const [
    statusUpdateMessage,
    setStatusUpdateMessage,
  ] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setIsLoading(true);
      setError('');

      const orderData =
        await getAdminOrders();

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : []
      );
    } catch (loadError) {
      console.error(loadError);

      setError(
        loadError.message ||
          'Could not load orders.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function openOrderModal(order) {
    setSelectedOrder(order);

    setSelectedStatus(
      order.order_status
    );

    setStatusUpdateError('');
    setStatusUpdateMessage('');
  }

  function closeOrderModal() {
    if (isUpdatingStatus) {
      return;
    }

    setSelectedOrder(null);
    setSelectedStatus('');
    setStatusUpdateError('');
    setStatusUpdateMessage('');
  }

  async function handleUpdateOrderStatus() {
    if (!selectedOrder) {
      return;
    }

    if (
      selectedStatus ===
      selectedOrder.order_status
    ) {
      setStatusUpdateError(
        'Please select a different status.'
      );

      return;
    }

    try {
      setIsUpdatingStatus(true);
      setStatusUpdateError('');
      setStatusUpdateMessage('');

      await updateAdminOrderStatus(
        selectedOrder.id,
        selectedStatus
      );

      const updatedOrder = {
        ...selectedOrder,
        order_status: selectedStatus,
      };

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          Number(order.id) ===
          Number(selectedOrder.id)
            ? updatedOrder
            : order
        )
      );

      setSelectedOrder(updatedOrder);

      setStatusUpdateMessage(
        'Order status updated successfully.'
      );
    } catch (updateError) {
      console.error(updateError);

      setStatusUpdateError(
        updateError.message ||
          'Could not update order status.'
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  const filteredOrders =
    useMemo(() => {
      const searchValue = searchText
        .trim()
        .toLowerCase();

      return orders.filter((order) => {
        const matchesStatus =
          statusFilter === 'all' ||
          order.order_status ===
            statusFilter;

        const searchableText = [
          order.order_number,
          order.customer_name,
          order.customer_email,
          order.customer_phone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const matchesSearch =
          !searchValue ||
          searchableText.includes(
            searchValue
          );

        return (
          matchesStatus &&
          matchesSearch
        );
      });
    }, [
      orders,
      searchText,
      statusFilter,
    ]);

  const pendingCount = orders.filter(
    (order) =>
      order.order_status === 'pending'
  ).length;

  const preparingCount = orders.filter(
    (order) =>
      order.order_status ===
      'preparing'
  ).length;

  const deliveredCount = orders.filter(
    (order) =>
      order.order_status ===
      'delivered'
  ).length;

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <p>Order management</p>
          <h1>Orders</h1>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={loadOrders}
          disabled={isLoading}
        >
          {isLoading
            ? 'Refreshing...'
            : 'Refresh Orders'}
        </button>
      </div>

      <div className="admin-order-summary-grid">
        <div className="admin-order-summary-card">
          <span>Total Orders</span>

          <strong>
            {orders.length}
          </strong>
        </div>

        <div className="admin-order-summary-card">
          <span>Pending</span>

          <strong>
            {pendingCount}
          </strong>
        </div>

        <div className="admin-order-summary-card">
          <span>Preparing</span>

          <strong>
            {preparingCount}
          </strong>
        </div>

        <div className="admin-order-summary-card">
          <span>Delivered</span>

          <strong>
            {deliveredCount}
          </strong>
        </div>
      </div>

      <div className="admin-panel-card">
        <div className="admin-order-toolbar">
          <div className="admin-search-box">
            <FaSearch />

            <input
              type="text"
              placeholder="Search order, customer, email or phone..."
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />
          </div>

          <select
            className="admin-order-filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            {statusOptions.map(
              (option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              )
            )}
          </select>

          <span className="admin-order-count">
            {filteredOrders.length}{' '}
            orders
          </span>
        </div>

        {isLoading && (
          <div className="admin-table-message">
            Loading orders...
          </div>
        )}

        {!isLoading && error && (
          <div className="admin-table-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadOrders}
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading &&
          !error &&
          filteredOrders.length === 0 && (
            <div className="admin-empty-orders">
              <FaBoxOpen />

              <h3>No orders found</h3>

              <p>
                There are no orders
                matching your search.
              </p>
            </div>
          )}

        {!isLoading &&
          !error &&
          filteredOrders.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-order-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map(
                    (order) => (
                      <tr key={order.id}>
                        <td>
                          <strong className="admin-order-number">
                            {
                              order.order_number
                            }
                          </strong>

                          <span className="admin-order-item-count">
                            {order.items
                              ?.length || 0}{' '}
                            item types
                          </span>
                        </td>

                        <td>
                          <div className="admin-customer-cell">
                            <strong>
                              {
                                order.customer_name
                              }
                            </strong>

                            <span>
                              {
                                order.customer_email
                              }
                            </span>
                          </div>
                        </td>

                        <td>
                          {
                            order.customer_phone
                          }
                        </td>

                        <td>
                          <strong>
                            LKR{' '}
                            {formatMoney(
                              order.total_amount
                            )}
                          </strong>
                        </td>

                        <td>
                          <div className="admin-payment-cell">
                            <span>
                              {formatPaymentMethod(
                                order.payment_method
                              )}
                            </span>

                            <small
                              className={`admin-payment-status ${order.payment_status}`}
                            >
                              {formatPaymentStatus(
                                order.payment_status
                              )}
                            </small>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-order-status ${order.order_status}`}
                          >
                            {formatStatus(
                              order.order_status
                            )}
                          </span>
                        </td>

                        <td>
                          {formatOrderDate(
                            order.created_at
                          )}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="admin-view-button"
                            onClick={() =>
                              openOrderModal(
                                order
                              )
                            }
                            title="View order"
                          >
                            <FaEye />
                            View
                          </button>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {selectedOrder && (
        <div
          className="admin-modal-overlay"
          onMouseDown={closeOrderModal}
        >
          <div
            className="admin-order-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-heading">
              <div>
                <p>Order details</p>

                <h2>
                  {
                    selectedOrder.order_number
                  }
                </h2>
              </div>

              <button
                type="button"
                onClick={closeOrderModal}
                disabled={isUpdatingStatus}
                aria-label="Close order details"
              >
                <FaTimes />
              </button>
            </div>

            <div className="admin-order-modal-status-row">
              <div>
                <span>Order status</span>

                <strong
                  className={`admin-order-status ${selectedOrder.order_status}`}
                >
                  {formatStatus(
                    selectedOrder.order_status
                  )}
                </strong>
              </div>

              <div>
                <span>Ordered at</span>

                <strong>
                  {formatOrderDate(
                    selectedOrder.created_at
                  )}
                </strong>
              </div>
            </div>

            <div className="admin-order-status-editor">
              <div>
                <label htmlFor="order-status">
                  Update Order Status
                </label>

                <select
                  id="order-status"
                  value={selectedStatus}
                  onChange={(event) => {
                    setSelectedStatus(
                      event.target.value
                    );

                    setStatusUpdateError(
                      ''
                    );

                    setStatusUpdateMessage(
                      ''
                    );
                  }}
                  disabled={
                    isUpdatingStatus
                  }
                >
                  <option value="pending">
                    Pending
                  </option>

                  <option value="confirmed">
                    Confirmed
                  </option>

                  <option value="preparing">
                    Preparing
                  </option>

                  <option value="out_for_delivery">
                    Out for Delivery
                  </option>

                  <option value="delivered">
                    Delivered
                  </option>

                  <option value="cancelled">
                    Cancelled
                  </option>
                </select>
              </div>

              <button
                type="button"
                className="admin-primary-button"
                onClick={
                  handleUpdateOrderStatus
                }
                disabled={
                  isUpdatingStatus ||
                  selectedStatus ===
                    selectedOrder.order_status
                }
              >
                {isUpdatingStatus
                  ? 'Updating...'
                  : 'Update Status'}
              </button>
            </div>

            {statusUpdateError && (
              <div className="admin-form-error">
                {statusUpdateError}
              </div>
            )}

            {statusUpdateMessage && (
              <div className="admin-form-success">
                {statusUpdateMessage}
              </div>
            )}

            <div className="admin-order-detail-grid">
              <div className="admin-order-detail-card">
                <h3>
                  Customer Details
                </h3>

                <div className="admin-detail-row">
                  <span>Name</span>

                  <strong>
                    {
                      selectedOrder.customer_name
                    }
                  </strong>
                </div>

                <div className="admin-detail-row">
                  <span>Email</span>

                  <strong>
                    {
                      selectedOrder.customer_email
                    }
                  </strong>
                </div>

                <div className="admin-detail-row">
                  <span>Phone</span>

                  <strong>
                    {
                      selectedOrder.customer_phone
                    }
                  </strong>
                </div>

                <div className="admin-detail-row address">
                  <span>
                    Delivery Address
                  </span>

                  <strong>
                    {
                      selectedOrder.delivery_address
                    }
                  </strong>
                </div>
              </div>

              <div className="admin-order-detail-card">
                <h3>
                  Payment Details
                </h3>

                <div className="admin-detail-row">
                  <span>
                    Payment Method
                  </span>

                  <strong>
                    {formatPaymentMethod(
                      selectedOrder.payment_method
                    )}
                  </strong>
                </div>

                <div className="admin-detail-row">
                  <span>
                    Payment Status
                  </span>

                  <strong>
                    {formatPaymentStatus(
                      selectedOrder.payment_status
                    )}
                  </strong>
                </div>

                <div className="admin-detail-row">
                  <span>Notes</span>

                  <strong>
                    {selectedOrder.notes ||
                      'No notes'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="admin-order-items-section">
              <h3>Ordered Items</h3>

              <div className="admin-order-items-list">
                {selectedOrder.items?.map(
                  (item) => (
                    <div
                      className="admin-order-item"
                      key={item.id}
                    >
                      <img
                        src={
                          item.image_url ||
                          'https://placehold.co/90x90?text=Food'
                        }
                        alt={
                          item.food_name
                        }
                      />

                      <div className="admin-order-item-info">
                        <strong>
                          {item.food_name}
                        </strong>

                        <span>
                          LKR{' '}
                          {formatMoney(
                            item.unit_price
                          )}{' '}
                          × {item.quantity}
                        </span>
                      </div>

                      <strong className="admin-order-line-total">
                        LKR{' '}
                        {formatMoney(
                          item.line_total
                        )}
                      </strong>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="admin-order-total-box">
              <div>
                <span>Subtotal</span>

                <strong>
                  LKR{' '}
                  {formatMoney(
                    selectedOrder.subtotal
                  )}
                </strong>
              </div>

              <div>
                <span>Delivery Fee</span>

                <strong>
                  LKR{' '}
                  {formatMoney(
                    selectedOrder.delivery_fee
                  )}
                </strong>
              </div>

              <div className="admin-order-grand-total">
                <span>Total</span>

                <strong>
                  LKR{' '}
                  {formatMoney(
                    selectedOrder.total_amount
                  )}
                </strong>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeOrderModal}
                disabled={isUpdatingStatus}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Orders;