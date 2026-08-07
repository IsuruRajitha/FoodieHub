import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  useSearchParams,
} from 'react-router-dom';

import FoodCard from '../components/FoodCard';
import CategoryFilter from '../components/CategoryFilter';
import SearchBar from '../components/SearchBar';
import { getFoods } from '../services/foodService';

function Menu() {
  const categories = [
    'Everything',
    'Rice',
    'Kottu',
    'Pasta',
    'Burgers',
    'Sides',
    'Drinks',
    'Desserts',
  ];

  const [searchParams] =
    useSearchParams();

  const selectedFoodId =
    searchParams.get('food');

  const foodRefs = useRef({});

  const [foods, setFoods] =
    useState([]);

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState('Everything');

  const [searchText, setSearchText] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [
    highlightedFoodId,
    setHighlightedFoodId,
  ] = useState(null);

  useEffect(() => {
    async function loadFoods() {
      try {
        setLoading(true);
        setError('');

        const data = await getFoods();

        setFoods(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (loadError) {
        console.error(loadError);

        setError(
          'Could not load the food menu.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadFoods();
  }, []);

  useEffect(() => {
    if (
      loading ||
      !selectedFoodId ||
      foods.length === 0
    ) {
      return;
    }

    const selectedFood = foods.find(
      (food) =>
        Number(food.id) ===
        Number(selectedFoodId)
    );

    if (!selectedFood) {
      return;
    }

    setSelectedCategory('Everything');
    setSearchText('');
    setHighlightedFoodId(
      Number(selectedFoodId)
    );

    const scrollTimer = window.setTimeout(
      () => {
        const target =
          foodRefs.current[
            selectedFoodId
          ];

        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
      },
      150
    );

    const highlightTimer =
      window.setTimeout(() => {
        setHighlightedFoodId(null);
      }, 2500);

    return () => {
      window.clearTimeout(
        scrollTimer
      );

      window.clearTimeout(
        highlightTimer
      );
    };
  }, [
    loading,
    foods,
    selectedFoodId,
  ]);

  const filteredFoods = useMemo(
    () =>
      foods.filter((food) => {
        const matchesCategory =
          selectedCategory ===
            'Everything' ||
          food.category ===
            selectedCategory;

        const matchesSearch =
          food.name
            .toLowerCase()
            .includes(
              searchText
                .trim()
                .toLowerCase()
            );

        return (
          matchesCategory &&
          matchesSearch
        );
      }),
    [
      foods,
      selectedCategory,
      searchText,
    ]
  );

  return (
    <main className="menu-page">
      <section className="menu-hero">
        <div className="container">
          <span className="eyebrow">
            Cooked to order
          </span>

          <h1>Find your favourite.</h1>

          <p>
            Freshly prepared dishes for
            every kind of craving.
          </p>
        </div>
      </section>

      <section className="menu-content">
        <div className="container">
          <CategoryFilter
            categories={categories}
            selectedCategory={
              selectedCategory
            }
            onCategoryChange={
              setSelectedCategory
            }
          />

          <SearchBar
            searchText={searchText}
            onSearchChange={
              setSearchText
            }
          />

          {loading && (
            <div className="empty-menu">
              <h2>Loading foods...</h2>

              <p>
                Please wait while we load
                the menu.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="empty-menu">
              <h2>
                Something went wrong
              </h2>

              <p>{error}</p>
            </div>
          )}

          {!loading &&
            !error &&
            (filteredFoods.length > 0 ? (
              <div className="cards menu-grid">
                {filteredFoods.map(
                  (food) => (
                    <div
                      key={food.id}
                      ref={(element) => {
                        if (element) {
                          foodRefs.current[
                            food.id
                          ] = element;
                        } else {
                          delete foodRefs
                            .current[
                            food.id
                          ];
                        }
                      }}
                      className={
                        Number(
                          highlightedFoodId
                        ) ===
                        Number(food.id)
                          ? 'menu-food-highlight'
                          : ''
                      }
                    >
                      <FoodCard
                        food={food}
                      />
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="empty-menu">
                <h2>No food found</h2>

                <p>
                  Try another search word
                  or select a different
                  category.
                </p>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}

export default Menu;