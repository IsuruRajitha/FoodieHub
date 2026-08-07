const GET_USERS_API =
  'http://localhost/foodiehub-backend/api/admin/getUsers.php';

const UPDATE_USER_STATUS_API =
  'http://localhost/foodiehub-backend/api/admin/updateUserStatus.php';

const DELETE_USER_API =
  'http://localhost/foodiehub-backend/api/admin/deleteUser.php';

async function readJsonResponse(response) {
  const responseText = await response.text();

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

export async function getAdminUsers() {
  const response = await fetch(
    GET_USERS_API
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load users.'
    );
  }

  return result.users;
}

export async function updateAdminUserStatus(
  userId,
  isActive
) {
  const response = await fetch(
    UPDATE_USER_STATUS_API,
    {
      method: 'PUT',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        user_id: Number(userId),
        is_active: Number(isActive),
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not update user status.'
    );
  }

  return result;
}

export async function deleteAdminUser(
  userId
) {
  const response = await fetch(
    DELETE_USER_API,
    {
      method: 'DELETE',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        user_id: Number(userId),
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not delete the user.'
    );
  }

  return result;
}