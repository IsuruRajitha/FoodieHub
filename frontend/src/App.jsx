import { Routes, Route } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Menu from './pages/Menu';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderSuccess from './pages/OrderSuccess';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';

import Dashboard from './pages/admin/Dashboard';
import AdminFoods from './pages/admin/Foods';
import AdminOrders from './pages/admin/Orders';
import AdminUsers from './pages/admin/Users';
import Messages from './pages/admin/Messages';
import Profile from './pages/Profile';

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Layout />}
      >
        <Route
          index
          element={<Home />}
        />

        <Route
          path="menu"
          element={<Menu />}
        />

        <Route
          path="about"
          element={<About />}
        />

        <Route
          path="contact"
          element={<Contact />}
        />

        <Route
          path="cart"
          element={<Cart />}
        />

        <Route
          element={<ProtectedRoute />}
        >
          <Route
            path="checkout"
            element={<Checkout />}
          />

          <Route
            path="orders"
            element={<Orders />}
          />
           <Route
    path="profile"
    element={<Profile />}
  />
        </Route>

        <Route
          path="order-success"
          element={<OrderSuccess />}
        />

        <Route
          path="login"
          element={<Login />}
        />

        <Route
          path="register"
          element={<Register />}
        />
      </Route>

      <Route element={<AdminRoute />}>
        <Route
          path="/admin"
          element={<AdminLayout />}
        >
          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="foods"
            element={<AdminFoods />}
          />

          <Route
            path="orders"
            element={<AdminOrders />}
          />

          <Route
            path="users"
            element={<AdminUsers />}
          />

          <Route
            path="messages"
            element={<Messages />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;