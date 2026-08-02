import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
  useOrders,
} from '../context/OrderContext';

import {
  useAuth,
} from '../context/AuthContext';

function Orders() {
  const {
    orders,
    loadOrders,
    clearOrders,
    restoreOrders,
    hasHiddenOrders,
    isLoadingOrders,
    ordersError,
  } = useOrders();

  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      loadOrders(user.id);
    }
  }, [user?.id]);

  function formatDate(dateString) {
    return new Date(
      dateString
    ).toLocaleString('en-LK', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  function getPaymentName(
    paymentMethod
  ) {
    if (
      paymentMethod ===
      'cash_on_delivery'
    ) {
      return 'Cash on delivery';
    }

    if (
      paymentMethod === 'card'
    ) {
      return 'Card payment';
    }

    return (
      paymentMethod ||
      'Not available'
    );
  }

  function getStatusName(status) {
    if (!status) {
      return 'Pending';
    }

    return status
      .replaceAll('_', ' ')
      .replace(
        /\b\w/g,
        (letter) =>
          letter.toUpperCase()
      );
  }

  function handleClearHistory() {
    clearOrders(user?.id);
  }

  async function handleRestoreHistory() {
    await restoreOrders(user?.id);
  }

  return (
    <main className="orders-page">
      <section className="orders-hero">
        <div className="container">
          <div className="orders-heading">
            <div>
              <span className="eyebrow">
                Order history
              </span>

              <h1>My orders.</h1>

              <p>
                View your previous and
                current food orders.
              </p>
            </div>

            <div className="order-history-actions">
              {orders.length > 0 && (
                <button
                  type="button"
                  className="clear-orders-button"
                  onClick={
                    handleClearHistory
                  }
                  disabled={
                    isLoadingOrders
                  }
                >
                  Clear history
                </button>
              )}

              {hasHiddenOrders && (
                <button
                  type="button"
                  className="restore-orders-button"
                  onClick={
                    handleRestoreHistory
                  }
                  disabled={
                    isLoadingOrders
                  }
                >
                  Restore history
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="orders-content">
        <div className="container">
          {isLoadingOrders ? (
            <div className="empty-orders">
              <div className="empty-orders-icon">
                ⏳
              </div>

              <h2>
                Loading orders...
              </h2>

              <p>
                Please wait while we
                load your order history.
              </p>
            </div>
          ) : ordersError ? (
            <div className="empty-orders">
              <div className="empty-orders-icon">
                ⚠️
              </div>

              <h2>
                Could not load orders
              </h2>

              <p>{ordersError}</p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  loadOrders(user?.id)
                }
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-orders">
              <div className="empty-orders-icon">
                🧾
              </div>

              <h2>
                {hasHiddenOrders
                  ? 'Order history cleared'
                  : 'No orders yet'}
              </h2>

              <p>
                {hasHiddenOrders
                  ? 'Your orders are hidden from this page. You can restore them at any time.'
                  : 'Your previous and current orders will appear here.'}
              </p>

              <div className="empty-order-actions">
                {hasHiddenOrders && (
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      handleRestoreHistory
                    }
                  >
                    Restore history
                  </button>
                )}

                <Link
                  to="/menu"
                  className="btn btn-primary"
                >
                  Browse the menu
                </Link>
              </div>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article
                  className="order-card"
                  key={order.id}
                >
                  <div className="order-card-header">
                    <div>
                      <span className="order-number">
                        Order{' '}
                        {
                          order.orderNumber
                        }
                      </span>

                      <p>
                        {formatDate(
                          order.createdAt
                        )}
                      </p>
                    </div>

                    <span className="order-status">
                      {getStatusName(
                        order.status
                      )}
                    </span>
                  </div>

                  <div className="order-items">
                    {order.items?.map(
                      (item) => (
                        <div
                          className="order-item"
                          key={item.id}
                        >
                          {item.image ? (
                            <img
                              src={
                                item.image
                              }
                              alt={
                                item.name
                              }
                            />
                          ) : (
                            <div className="order-image-placeholder">
                              🍽️
                            </div>
                          )}

                          <div className="order-item-info">
                            <h3>
                              {item.name}
                            </h3>

                            <span>
                              Quantity:{' '}
                              {
                                item.quantity
                              }
                            </span>
                          </div>

                          <strong>
                            LKR{' '}
                            {(
                              Number(
                                item.price
                              ) *
                              Number(
                                item.quantity
                              )
                            ).toLocaleString()}
                          </strong>
                        </div>
                      )
                    )}
                  </div>

                  <div className="order-information">
                    <div>
                      <span>
                        Delivery address
                      </span>

                      <strong>
                        {order.customer
                          ?.address ||
                          'Not available'}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Payment
                      </span>

                      <strong>
                        {getPaymentName(
                          order.paymentMethod
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Payment status
                      </span>

                      <strong>
                        {getStatusName(
                          order.paymentStatus
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="order-card-footer">
                    <div>
                      <span>Total</span>

                      <strong>
                        LKR{' '}
                        {Number(
                          order.total
                        ).toLocaleString()}
                      </strong>
                    </div>

                    <Link
                      to="/menu"
                      className="btn btn-light btn-sm"
                    >
                      Order again
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Orders;