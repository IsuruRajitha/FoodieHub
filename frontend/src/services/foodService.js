const API_URL = "http://localhost/foodiehub-backend/api/foods";

export async function getFoods() {
  const response = await fetch(`${API_URL}/getFoods.php`);

  if (!response.ok) {
    throw new Error("Failed to fetch foods.");
  }

  const data = await response.json();

  return data.foods;
}