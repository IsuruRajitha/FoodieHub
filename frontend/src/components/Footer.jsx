import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link className="brand" to="/">
              Foodie<span>Hub</span>
            </Link>

            <p>
              Good food, thoughtfully made and delivered across Colombo.
            </p>
          </div>

          <div>
            <h3>Explore</h3>

            <Link to="/menu">Menu</Link>
            <br />

            <Link to="/about">Our Story</Link>
            <br />

            <Link to="/orders">Track Orders</Link>
          </div>

          <div>
            <h3>Visit Us</h3>

            <p>
              42 Galle Road, Colombo 03
              <br />
              Daily, 10:00 - 22:30
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} FoodieHub. Made fresh in Sri Lanka.
        </div>
      </div>
    </footer>
  );
}

export default Footer;