import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';

function Checkout() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartTotal,
    clearCart,
  } = useCart();

  const {
  createOrder,
  isCreatingOrder,
} = useOrders();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    paymentMethod: 'cash',
  });

  const [errors, setErrors] = useState({});
  const [orderCompleted, setOrderCompleted] = useState(false);

  const deliveryFee =
    cartTotal >= 3000 || cartTotal === 0 ? 0 : 350;

  const finalTotal = cartTotal + deliveryFee;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: '',
    }));
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    } else if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Enter a valid 10-digit phone number.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required.';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required.';
    }

    return newErrors;
  }

 async function handleSubmit(event) {
  event.preventDefault();

  const newErrors = validateForm();

  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return;
  }

  try {
    const newOrder = await createOrder({
      user: {
        id: user?.id,
      },

      customer: {
        name: formData.fullName,
        email: user?.email || '',
        phone: formData.phone,
      },

      address: {
        street: formData.address,
        city: formData.city,
      },

      paymentMethod: formData.paymentMethod,
      items: cartItems,
      subtotal: cartTotal,
      deliveryFee,
      total: finalTotal,
    });

    // Mark the order as completed first
    setOrderCompleted(true);

    // Move to the success page
    navigate('/order-success', {
      state: {
        order: newOrder,
      },
    });

    // Clear the cart after the order is successful
    clearCart();

  } catch (error) {
    console.error('Order error:', error);

    setErrors({
      submit:
        error.message ||
        'Could not place your order. Please try again.',
    });
  }
}

  if (cartItems.length === 0 && !orderCompleted) {
  return <Navigate to="/cart" replace />;
}

  return (
    <main className="checkout-page">
      <section className="checkout-hero">
        <div className="container">
          <span className="eyebrow">Final step</span>
          <h1>Checkout.</h1>
          <p>
            Enter your delivery details and confirm your order.
          </p>
        </div>
      </section>

      <section className="checkout-content">
        <div className="container checkout-layout">
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="checkout-card">
              <div className="checkout-card-heading">
                <span>1</span>

                <div>
                  <h2>Delivery details</h2>
                  <p>Tell us where to deliver your food.</p>
                </div>
              </div>

              <div className="checkout-form-grid">
                <div className="checkout-form-group">
                  <label htmlFor="fullName">
                    Full Name
                  </label>

                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={
                      errors.fullName
                        ? 'checkout-input-error'
                        : ''
                    }
                  />

                  {errors.fullName && (
                    <span className="checkout-error-message">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="checkout-form-group">
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0771234567"
                    maxLength="10"
                    className={
                      errors.phone
                        ? 'checkout-input-error'
                        : ''
                    }
                  />

                  {errors.phone && (
                    <span className="checkout-error-message">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="checkout-form-group checkout-full-width">
                  <label htmlFor="address">
                    Delivery Address
                  </label>

                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House number, street and area"
                    className={
                      errors.address
                        ? 'checkout-input-error'
                        : ''
                    }
                  />

                  {errors.address && (
                    <span className="checkout-error-message">
                      {errors.address}
                    </span>
                  )}
                </div>

                <div className="checkout-form-group checkout-full-width">
                  <label htmlFor="city">
                    City
                  </label>

                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className={
                      errors.city
                        ? 'checkout-input-error'
                        : ''
                    }
                  />

                  {errors.city && (
                    <span className="checkout-error-message">
                      {errors.city}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="checkout-card">
              <div className="checkout-card-heading">
                <span>2</span>

                <div>
                  <h2>Payment method</h2>
                  <p>Choose how you want to pay.</p>
                </div>
              </div>

              <div className="payment-options">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={
                      formData.paymentMethod === 'cash'
                    }
                    onChange={handleChange}
                  />

                  <div>
                    <strong>Cash on delivery</strong>
                    <span>
                      Pay when your order arrives.
                    </span>
                  </div>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={
                      formData.paymentMethod === 'card'
                    }
                    onChange={handleChange}
                  />

                  <div>
                    <strong>Card payment</strong>
                    <span>
                      Demo option for the frontend project.
                    </span>
                  </div>
                </label>
              </div>
            </div>
            {errors.submit && (
  <p className="checkout-error-message">
    {errors.submit}
  </p>
)}

            <button
  type="submit"
  className="place-order-button"
  disabled={isCreatingOrder}
>
  {isCreatingOrder
    ? 'Placing order...'
    : 'Place order'}
</button>
          </form>

          <aside className="checkout-summary">
            <h2>Your order</h2>

            <div className="checkout-summary-items">
              {cartItems.map((item) => (
                <article
                  className="checkout-summary-item"
                  key={item.id}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div>
                    <h3>{item.name}</h3>
                    <span>
                      Quantity: {item.quantity}
                    </span>
                  </div>

                  <strong>
                    LKR{' '}
                    {(
                      item.price * item.quantity
                    ).toLocaleString()}
                  </strong>
                </article>
              ))}
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>
                LKR {cartTotal.toLocaleString()}
              </strong>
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
              <strong>
                LKR {finalTotal.toLocaleString()}
              </strong>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default Checkout;