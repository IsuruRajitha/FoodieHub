import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { CartProvider } from './context/CartContext';

import './assets/css/global.css';
import './assets/css/navbar.css';
import './assets/css/footer.css';
import './assets/css/home.css';
import './assets/css/cards.css';
import './assets/css/menu.css';
import './assets/css/responsive.css';
import './assets/css/cart.css';
import './assets/css/checkout.css';
import './assets/css/success.css';
import { OrderProvider } from './context/OrderContext';
import './assets/css/orders.css';
import { AuthProvider } from './context/AuthContext';
import './assets/css/auth.css';
import './assets/css/about.css';
import './assets/css/contact.css';
import './assets/css/admin.css';
import './assets/css/profile.css';

ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <OrderProvider>
            <App />
          </OrderProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);