import { useEffect, useMemo, useState } from 'react';

import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';

import {
  addAdminFood,
  deleteAdminFood,
  getAdminFoods,
  updateAdminFood,
} from '../../services/adminFoodService';

const initialFormData = {
  name: '',
  category_id: '',
  description: '',
  prep_time: '',
  price: '',
  image_url: '',
  is_available: '1',
};

function Foods() {
  const [foods, setFoods] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Add/Edit modal states
  const [showFoodModal, setShowFoodModal] =
    useState(false);

  const [editingFood, setEditingFood] =
    useState(null);

  const [formData, setFormData] =
    useState(initialFormData);

  const [formError, setFormError] =
    useState('');

  const [isSaving, setIsSaving] =
    useState(false);

  // Delete modal states
  const [foodToDelete, setFoodToDelete] =
    useState(null);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState('');

  useEffect(() => {
    loadFoods();
  }, []);

  async function loadFoods() {
    try {
      setIsLoading(true);
      setError('');

      const foodData = await getAdminFoods();

      setFoods(foodData);
    } catch (loadError) {
      console.error(loadError);

      setError(
        loadError.message ||
          'Could not load foods.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function openAddModal() {
    setEditingFood(null);
    setFormData(initialFormData);
    setFormError('');
    setShowFoodModal(true);
  }

  function openEditModal(food) {
    setEditingFood(food);

    setFormData({
      name: food.name ?? '',
      category_id: String(
        food.category_id ?? ''
      ),
      description: food.description ?? '',
      prep_time: String(
        food.prep_time ?? ''
      ),
      price: String(food.price ?? ''),
      image_url: food.image_url ?? '',
      is_available: String(
        food.is_available ?? '1'
      ),
    });

    setFormError('');
    setShowFoodModal(true);
  }

  function closeFoodModal() {
    if (isSaving) {
      return;
    }

    setShowFoodModal(false);
    setEditingFood(null);
    setFormData(initialFormData);
    setFormError('');
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setFormError('');
  }

  async function handleSaveFood(event) {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.category_id ||
      !formData.description.trim() ||
      !formData.prep_time ||
      !formData.price ||
      !formData.image_url.trim()
    ) {
      setFormError(
        'Please complete all fields.'
      );

      return;
    }

    if (Number(formData.price) <= 0) {
      setFormError(
        'Price must be greater than zero.'
      );

      return;
    }

    if (Number(formData.prep_time) <= 0) {
      setFormError(
        'Preparation time must be greater than zero.'
      );

      return;
    }

    const foodData = {
      name: formData.name.trim(),

      category_id: Number(
        formData.category_id
      ),

      description:
        formData.description.trim(),

      prep_time: Number(
        formData.prep_time
      ),

      price: Number(formData.price),

      image_url:
        formData.image_url.trim(),

      is_available: Number(
        formData.is_available
      ),
    };

    try {
      setIsSaving(true);
      setFormError('');

      if (editingFood) {
        await updateAdminFood({
          id: Number(editingFood.id),
          ...foodData,
        });
      } else {
        await addAdminFood(foodData);
      }

      setShowFoodModal(false);
      setEditingFood(null);
      setFormData(initialFormData);

      await loadFoods();
    } catch (saveError) {
      console.error(saveError);

      setFormError(
        saveError.message ||
          `Could not ${
            editingFood ? 'update' : 'add'
          } food.`
      );
    } finally {
      setIsSaving(false);
    }
  }

  function openDeleteModal(food) {
    setFoodToDelete(food);
    setDeleteError('');
  }

  function closeDeleteModal() {
    if (isDeleting) {
      return;
    }

    setFoodToDelete(null);
    setDeleteError('');
  }

  async function handleDeleteFood() {
    if (!foodToDelete) {
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError('');

      await deleteAdminFood(
        foodToDelete.id
      );

      setFoods((currentFoods) =>
        currentFoods.filter(
          (food) =>
            Number(food.id) !==
            Number(foodToDelete.id)
        )
      );

      setFoodToDelete(null);
    } catch (deleteRequestError) {
      console.error(deleteRequestError);

      setDeleteError(
        deleteRequestError.message ||
          'Could not delete food.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const filteredFoods = useMemo(() => {
    const searchValue = searchText
      .trim()
      .toLowerCase();

    if (!searchValue) {
      return foods;
    }

    return foods.filter((food) => {
      const foodName =
        food.name?.toLowerCase() ?? '';

      const categoryName =
        food.category?.toLowerCase() ?? '';

      return (
        foodName.includes(searchValue) ||
        categoryName.includes(searchValue)
      );
    });
  }, [foods, searchText]);

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <p>Food management</p>
          <h1>Foods</h1>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openAddModal}
        >
          <FaPlus />
          Add Food
        </button>
      </div>

      <div className="admin-panel-card">
        <div className="admin-food-toolbar">
          <div className="admin-search-box">
            <FaSearch />

            <input
              type="text"
              placeholder="Search food or category..."
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />
          </div>

          <span className="admin-food-count">
            {filteredFoods.length} foods
          </span>
        </div>

        {isLoading && (
          <div className="admin-table-message">
            Loading foods...
          </div>
        )}

        {!isLoading && error && (
          <div className="admin-table-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadFoods}
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading &&
          !error &&
          filteredFoods.length === 0 && (
            <div className="admin-table-message">
              No foods found.
            </div>
          )}

        {!isLoading &&
          !error &&
          filteredFoods.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-food-table">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Prep Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFoods.map(
                    (food) => {
                      const isAvailable =
                        Number(
                          food.is_available
                        ) === 1;

                      return (
                        <tr key={food.id}>
                          <td>
                            <div className="admin-food-info">
                              <img
                                src={
                                  food.image_url
                                }
                                alt={food.name}
                              />

                              <div>
                                <strong>
                                  {food.name}
                                </strong>

                                <span>
                                  {
                                    food.description
                                  }
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {food.category}
                          </td>

                          <td>
                            LKR{' '}
                            {Number(
                              food.price
                            ).toLocaleString()}
                          </td>

                          <td>
                            {food.prep_time} min
                          </td>

                          <td>
                            <span
                              className={
                                isAvailable
                                  ? 'admin-status available'
                                  : 'admin-status unavailable'
                              }
                            >
                              {isAvailable
                                ? 'Available'
                                : 'Unavailable'}
                            </span>
                          </td>

                          <td>
                            <div className="admin-table-actions">
                              <button
                                type="button"
                                className="admin-edit-button"
                                title="Edit food"
                                onClick={() =>
                                  openEditModal(
                                    food
                                  )
                                }
                              >
                                <FaEdit />
                              </button>

                              <button
                                type="button"
                                className="admin-delete-button"
                                title="Delete food"
                                onClick={() =>
                                  openDeleteModal(
                                    food
                                  )
                                }
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Add/Edit Food Modal */}

      {showFoodModal && (
        <div
          className="admin-modal-overlay"
          onMouseDown={closeFoodModal}
        >
          <div
            className="admin-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-heading">
              <div>
                <p>Food management</p>

                <h2>
                  {editingFood
                    ? 'Edit Food'
                    : 'Add New Food'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeFoodModal}
                disabled={isSaving}
                aria-label="Close modal"
              >
                <FaTimes />
              </button>
            </div>

            {formError && (
              <div className="admin-form-error">
                {formError}
              </div>
            )}

            <form
              className="admin-food-form"
              onSubmit={handleSaveFood}
            >
              <div className="admin-form-grid">
                <div className="admin-form-group">
                  <label htmlFor="food-name">
                    Food Name
                  </label>

                  <input
                    id="food-name"
                    name="name"
                    value={formData.name}
                    onChange={
                      handleFormChange
                    }
                    disabled={isSaving}
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="category">
                    Category
                  </label>

                  <select
                    id="category"
                    name="category_id"
                    value={
                      formData.category_id
                    }
                    onChange={
                      handleFormChange
                    }
                    disabled={isSaving}
                  >
                    <option value="">
                      Select category
                    </option>

                    <option value="1">
                      Burgers
                    </option>

                    <option value="2">
                      Sides
                    </option>

                    <option value="3">
                      Rice
                    </option>

                    <option value="4">
                      Pasta
                    </option>

                    <option value="5">
                      Drinks
                    </option>

                    <option value="6">
                      Desserts
                    </option>

                    <option value="7">
                      Kottu
                    </option>
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  value={
                    formData.description
                  }
                  onChange={
                    handleFormChange
                  }
                  disabled={isSaving}
                />
              </div>

              <div className="admin-form-grid">
                <div className="admin-form-group">
                  <label htmlFor="price">
                    Price (LKR)
                  </label>

                  <input
                    id="price"
                    type="number"
                    name="price"
                    min="1"
                    step="0.01"
                    value={formData.price}
                    onChange={
                      handleFormChange
                    }
                    disabled={isSaving}
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="prep-time">
                    Prep Time (minutes)
                  </label>

                  <input
                    id="prep-time"
                    type="number"
                    name="prep_time"
                    min="1"
                    value={
                      formData.prep_time
                    }
                    onChange={
                      handleFormChange
                    }
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label htmlFor="image-url">
                  Image URL
                </label>

                <input
                  id="image-url"
                  type="url"
                  name="image_url"
                  value={
                    formData.image_url
                  }
                  onChange={
                    handleFormChange
                  }
                  disabled={isSaving}
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="availability">
                  Availability
                </label>

                <select
                  id="availability"
                  name="is_available"
                  value={
                    formData.is_available
                  }
                  onChange={
                    handleFormChange
                  }
                  disabled={isSaving}
                >
                  <option value="1">
                    Available
                  </option>

                  <option value="0">
                    Unavailable
                  </option>
                </select>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={closeFoodModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={isSaving}
                >
                  {isSaving
                    ? 'Saving...'
                    : editingFood
                      ? 'Update Food'
                      : 'Save Food'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Food Modal */}

      {foodToDelete && (
        <div
          className="admin-modal-overlay"
          onMouseDown={closeDeleteModal}
        >
          <div
            className="admin-delete-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-delete-icon">
              <FaTrash />
            </div>

            <h2>Delete Food?</h2>

            <p>
              Are you sure you want to delete{' '}
              <strong>
                {foodToDelete.name}
              </strong>
              ?
            </p>

            <p className="admin-delete-warning">
              This action cannot be undone.
            </p>

            {deleteError && (
              <div className="admin-form-error">
                {deleteError}
              </div>
            )}

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-confirm-delete-button"
                onClick={
                  handleDeleteFood
                }
                disabled={isDeleting}
              >
                {isDeleting
                  ? 'Deleting...'
                  : 'Delete Food'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Foods;