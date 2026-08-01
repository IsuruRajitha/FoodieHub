const GET_ORDERS_API =
  'http://localhost/foodiehub-backend/api/admin/getOrders.php';

const UPDATE_ORDER_STATUS_API =
  'http://localhost/foodiehub-backend/api/admin/updateOrderStatus.php';

async function readJsonResponse(response) {
  const responseText =
    await response.text();

  try {
    return JSON.parse(responseText);
  } catch {
    console.error(
      'Invalid server response:',
      responseText
    );

    throw new Error(
      'The server returned an invalid response.'
    );
  }
}

export async function getAdminOrders() {
  const response = await fetch(
    GET_ORDERS_API
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load orders.'
    );
  }

  return result.orders;
}

export async function updateAdminOrderStatus(
  orderId,
  orderStatus
) {
  const response = await fetch(
    UPDATE_ORDER_STATUS_API,
    {
      method: 'PUT',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        order_id: Number(orderId),
        order_status: orderStatus,
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not update order status.'
    );
  }

  return result;
}