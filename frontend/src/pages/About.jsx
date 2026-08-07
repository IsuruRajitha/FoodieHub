import { Link } from 'react-router-dom';
import {
  FaHeart,
  FaLeaf,
  FaMotorcycle,
  FaShieldAlt,
  FaUsers,
  FaUtensils,
} from 'react-icons/fa';

function About() {
  const values = [
    {
      id: 1,
      icon: <FaUtensils />,
      title: 'Quality Food',
      description:
        'We carefully select meals from trusted restaurants to give you fresh and delicious choices.',
    },
    {
      id: 2,
      icon: <FaMotorcycle />,
      title: 'Fast Delivery',
      description:
        'Our delivery process is designed to bring your order quickly and safely to your doorstep.',
    },
    {
      id: 3,
      icon: <FaShieldAlt />,
      title: 'Safe Ordering',
      description:
        'We provide a simple and secure ordering experience from menu selection to checkout.',
    },
    {
      id: 4,
      icon: <FaHeart />,
      title: 'Customer First',
      description:
        'Every feature is designed to make food ordering easy, enjoyable, and convenient.',
    },
  ];

  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="container about-hero-content">
          <span className="eyebrow">Our story</span>

          <h1>
            Good food brings
            <span> people together.</span>
          </h1>

          <p>
            FoodieHub is a simple food-ordering platform created to
            help customers discover delicious meals and order them
            without unnecessary complications.
          </p>

          <div className="about-hero-actions">
            <Link to="/menu" className="btn btn-primary">
              Explore the menu
            </Link>

            <Link to="/contact" className="btn btn-outline">
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <section className="about-story-section">
        <div className="container about-story-layout">
          <div className="about-story-image-wrapper">
            <img
              src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200&auto=format&fit=crop&q=80"
              alt="People preparing food together"
              className="about-story-image"
            />

            <div className="about-experience-card">
              <strong>100%</strong>
              <span>Made with passion</span>
            </div>
          </div>

          <div className="about-story-content">
            <span className="eyebrow">Who we are</span>

            <h2>Making every food order feel effortless.</h2>

            <p>
              We believe ordering food should be quick, clear, and
              enjoyable. FoodieHub brings food choices, cart
              management, checkout, user accounts, and previous
              orders into one easy-to-use platform.
            </p>

            <p>
              This platform was built with a focus on simple design,
              useful features, and a friendly experience for every
              customer.
            </p>

            <div className="about-story-points">
              <div>
                <FaLeaf />
                <span>Fresh meal choices</span>
              </div>

              <div>
                <FaUsers />
                <span>Designed for everyone</span>
              </div>

              <div>
                <FaMotorcycle />
                <span>Reliable delivery experience</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values-section">
        <div className="container">
          <div className="about-section-heading">
            <span className="eyebrow">What matters to us</span>

            <h2>Our core values</h2>

            <p>
              These principles guide how we design and improve the
              FoodieHub experience.
            </p>
          </div>

          <div className="about-values-grid">
            {values.map((value) => (
              <article className="about-value-card" key={value.id}>
                <div className="about-value-icon">
                  {value.icon}
                </div>

                <h3>{value.title}</h3>

                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta-section">
        <div className="container about-cta">
          <div>
            <span className="eyebrow">Feeling hungry?</span>
            <h2>Your next favourite meal is waiting.</h2>
          </div>

          <Link to="/menu" className="btn btn-primary">
            Order now
          </Link>
        </div>
      </section>
    </main>
  );
}

export default About;