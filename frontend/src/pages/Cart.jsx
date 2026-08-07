import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';


function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    cartTotal,
  } = useCart();

  const deliveryFee = cartTotal >= 3000 || cartTotal === 0 ? 0 : 350;
  const finalTotal = cartTotal + deliveryFee;

  return (
    <main className="cart-page">
      <section className="cart-hero">
        <div className="container">
          <span className="eyebrow">Almost there</span>
          <h1>Your cart.</h1>
        </div>
      </section>

      <section className="cart-content">
        <div className="container cart-layout">
          <div className="cart-items-panel">
            {cartItems.length === 0 ? (
              <div className="cart-empty-state">
                <div className="cart-empty-icon">🛒</div>

                <h2>Your cart is hungry</h2>

                <p>Add something delicious to get started.</p>

                <Link to="/menu" className="btn btn-primary">
                  Browse the menu
                </Link>
              </div>
            ) : (
              <div className="cart-items-list">
                {cartItems.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item-image"
                    />

                    <div className="cart-item-details">
                      <span className="category-pill">
                        {item.category}
                      </span>

                      <h3>{item.name}</h3>

                      <p className="cart-item-price">
                        LKR {item.price.toLocaleString()}
                      </p>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                        >
                          +
                        </button>
                      </div>

                      <strong>
                        LKR {(item.price * item.quantity).toLocaleString()}
                      </strong>

                      <button
                        type="button"
                        className="remove-item-button"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="order-summary">
            <h2>Order summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>LKR {cartTotal.toLocaleString()}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <strong>
                {deliveryFee === 0
                  ? 'Free'
                  : `LKR ${deliveryFee.toLocaleString()}`}
              </strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total</span>
              <strong>LKR {finalTotal.toLocaleString()}</strong>
            </div>

            <p className="delivery-note">
              Free delivery on orders over LKR 3,000.
            </p>

            {cartItems.length === 0 ? (
  <button
    type="button"
    className="checkout-button"
    disabled
  >
    Continue to checkout
  </button>
) : (
  <Link
    to="/checkout"
    className="checkout-button checkout-link"
  >
    Continue to checkout
  </Link>
)}
          </aside>
        </div>
      </section>
    </main>
  );
}

export default Cart;