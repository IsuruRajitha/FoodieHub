import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { FaShoppingCart } from 'react-icons/fa';

import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { cartCount } = useCart();

  const {
    user,
    isLoggedIn,
    logout,
  } = useAuth();

  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register';

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <div className="container nav">
        <Link className="brand" to="/">
          Foodie<span>Hub</span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/menu"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Menu
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Our Story
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Contact
          </NavLink>

          {isLoggedIn && !isAuthPage && (
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              My Orders
            </NavLink>
          )}
        </nav>

        <div className="user-actions">
          {isAuthPage ? (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive
                    ? 'auth-nav-button auth-nav-active'
                    : 'auth-nav-button auth-nav-outline'
                }
              >
                Sign in
              </NavLink>

              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive
                    ? 'auth-nav-button auth-nav-active'
                    : 'auth-nav-button auth-nav-outline'
                }
              >
                Join us
              </NavLink>
            </>
          ) : (
            <>
              {isLoggedIn ? (
                <>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      isActive
                        ? 'navbar-user active'
                        : 'navbar-user'
                    }
                  >
                    Hi, {user.name.split(' ')[0]}
                  </NavLink>

                  <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  className="login-link"
                >
                  Login
                </NavLink>
              )}

              <NavLink
                to="/cart"
                className="cart-button"
              >
                <FaShoppingCart className="cart-icon" />

                <span>Cart</span>

                {cartCount > 0 && (
                  <span className="cart-badge">
                    {cartCount}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;