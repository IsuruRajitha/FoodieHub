import { useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext';

function FoodCard({ food }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const cartFood = {
    ...food,
    id: Number(food.id),
    price: Number(food.price),
    image: food.image_url,
    time: food.prep_time,
  };

  function handleCardClick() {
    navigate(`/menu?food=${food.id}`);
  }

  function handleAddToCart(event) {
    event.stopPropagation();

    addToCart(cartFood);
  }

  function handleKeyDown(event) {
    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      handleCardClick();
    }
  }

  return (
    <article
      className="food-card food-card-clickable"
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex="0"
      aria-label={`View ${food.name} in menu`}
    >
      <img
        src={food.image_url}
        alt={food.name}
        className="food-image"
      />

      <div className="food-body">
        <div className="food-meta">
          <span className="category-pill">
            {food.category}
          </span>

          <span>
            {food.prep_time} min
          </span>
        </div>

        <h3>{food.name}</h3>

        <p className="muted">
          {food.description}
        </p>

        <div className="food-bottom">
          <span className="price">
            LKR{' '}
            {Number(
              food.price
            ).toLocaleString()}
          </span>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleAddToCart}
          >
            Add +
          </button>
        </div>
      </div>
    </article>
  );
}

export default FoodCard;  