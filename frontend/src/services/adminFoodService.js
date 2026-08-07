const GET_FOODS_API =
  'http://localhost/foodiehub-backend/api/admin/getFoods.php';

const ADD_FOOD_API =
  'http://localhost/foodiehub-backend/api/admin/addFood.php';

const UPDATE_FOOD_API =
  'http://localhost/foodiehub-backend/api/admin/updateFood.php';

const DELETE_FOOD_API =
  'http://localhost/foodiehub-backend/api/admin/deleteFood.php';

async function readJsonResponse(response) {
  const responseText = await response.text();

  try {
    return JSON.parse(responseText);
  } catch {
    throw new Error(
      'The server returned an invalid response.'
    );
  }
}

export async function getAdminFoods() {
  const response = await fetch(GET_FOODS_API);
  const result = await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || 'Could not load foods.'
    );
  }

  return result.foods;
}

export async function addAdminFood(foodData) {
  const response = await fetch(ADD_FOOD_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(foodData),
  });

  const result = await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || 'Could not add food.'
    );
  }

  return result;
}

export async function updateAdminFood(
  foodData
) {
  const response = await fetch(
    UPDATE_FOOD_API,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(foodData),
    }
  );

  const result = await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not update food.'
    );
  }

  return result;
}

export async function deleteAdminFood(foodId) {
  const response = await fetch(
    DELETE_FOOD_API,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: Number(foodId),
      }),
    }
  );

  const result = await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not delete food.'
    );
  }

  return result;
}