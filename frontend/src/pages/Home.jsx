import { Link } from 'react-router-dom';
import FoodCard from '../components/FoodCard';
import { useEffect, useState } from 'react';
import { getFoods } from '../services/foodService';

function Home() {
  const [featuredFoods, setFeaturedFoods] = useState([]);

useEffect(() => {
  loadFoods();
}, []);

async function loadFoods() {
  try {
    const foods = await getFoods();

    setFeaturedFoods(
      foods
        .filter(food => Number(food.is_available) === 1)
        .slice(0, 3)
    );
  } catch (error) {
    console.error(error);
  }
}

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              Made in Colombo · Delivered with care
            </span>

            <h1>
              Cravings, <em>beautifully</em> handled.
            </h1>

            <p>
              Comfort food with a Sri Lankan heartbeat. Cooked fresh, packed
              thoughtfully, and delivered while it is still delicious.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-primary" to="/menu">
                Explore the menu →
              </Link>

              <Link className="btn btn-light" to="/about">
                Meet our kitchen
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <strong>30 min</strong>
                <span className="muted">average delivery</span>
              </div>

              <div>
                <strong>4.8/5</strong>
                <span className="muted">happy diners</span>
              </div>

              <div>
                <strong>Fresh</strong>
                <span className="muted">every single day</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85"
              alt="Colourful fresh food bowl"
            />

            <div className="floating-card">
              <span>Today's favourite</span>
              Home-style chicken rice
            </div>
          </div>
        </div>
      </section>

     <section className="section">
  <div className="container">
    <div className="section-heading">
      <div>
        <span className="eyebrow">Kitchen favourites</span>
        <h2>The good stuff.</h2>
      </div>

      <p>
        A little spicy, deeply comforting, and made with ingredients we would
        happily serve at our own table.
      </p>
    </div>

    <div className="cards">
      {featuredFoods.map((food) => (
        <FoodCard
          key={food.id}
          food={food}
        />
      ))}
    </div>
  </div>
</section>

<section className="steps-section">
  <div className="container steps-layout">
    <div className="steps-content">
      <span className="eyebrow">
        Simple ordering
      </span>

      <h2>
        Dinner is three easy
        <br />
        steps away.
      </h2>

      <p>
        Pick what you love, tell us where you are, and follow your
        meal from our kitchen to your door.
      </p>

      <Link to="/menu" className="steps-button">
        Start an order
      </Link>
    </div>

    <div className="steps-grid">
      <article className="step-card">
        <span className="step-number">01</span>
        <h3>Choose</h3>
        <p>
          Browse our fresh daily menu.
        </p>
      </article>

      <article className="step-card">
        <span className="step-number">02</span>
        <h3>Order</h3>
        <p>
          Checkout securely in seconds.
        </p>
      </article>

      <article className="step-card">
        <span className="step-number">03</span>
        <h3>Enjoy</h3>
        <p>
          Track, unwrap, and dig in.
        </p>
      </article>
    </div>
  </div>
</section>

    </main>
  );
}

export default Home;