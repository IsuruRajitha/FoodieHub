import { Link, useLocation } from 'react-router-dom';

function OrderSuccess() {
  const location = useLocation();

  // Checkout sends:
  // state: { order: newOrder }
  const order = location.state?.order;

  const orderNumber =
    order?.orderNumber || 'Confirmed';

  return (
    <main className="success-page">
      <div className="container">
        <div className="success-card">
          <div className="success-icon">✓</div>

          <span className="eyebrow">
            Order confirmed
          </span>

          <h1>Thank you!</h1>

          <p>
            Your order has been placed successfully.
            We will prepare your food and deliver it soon.
          </p>

          <div className="success-order-number">
            <span>Your order number</span>

            <strong>{orderNumber}</strong>
          </div>

          <div className="success-actions">
            <Link
              to="/orders"
              className="btn btn-primary"
            >
              View my orders
            </Link>

            <Link
              to="/menu"
              className="btn btn-light"
            >
              Order more food
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default OrderSuccess;