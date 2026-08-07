const ORDER_API_URL =
  "http://localhost/foodiehub-backend/api/orders";

export async function createOrderRequest(orderData) {
  const response = await fetch(
    `${ORDER_API_URL}/createOrder.php`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message);
  }

  return result.order;
}

export async function getOrders(userId) {
  const response = await fetch(
    `${ORDER_API_URL}/getOrders.php?user_id=${userId}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message);
  }

  return result.orders;
}