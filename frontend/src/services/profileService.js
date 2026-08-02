const PROFILE_API =
  'http://localhost/foodiehub-backend/api/user';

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

export async function getUserProfile(
  userId
) {
  const response = await fetch(
    `${PROFILE_API}/getProfile.php?user_id=${Number(
      userId
    )}`
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load your profile.'
    );
  }

  return result.user;
}

export async function updateUserProfile(
  userId,
  name,
  phone
) {
  const response = await fetch(
    `${PROFILE_API}/updateProfile.php`,
    {
      method: 'PUT',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        user_id: Number(userId),
        name: name.trim(),
        phone: phone.trim(),
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not update your profile.'
    );
  }

  return result;
}

export async function changePassword(
  userId,
  currentPassword,
  newPassword,
  confirmPassword
) {
  const response = await fetch(
    `${PROFILE_API}/changePassword.php`,
    {
      method: 'PUT',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        user_id: Number(userId),
        current_password:
          currentPassword,
        new_password:
          newPassword,
        confirm_password:
          confirmPassword,
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not change password.'
    );
  }

  return result;
}

export async function getProfileStats(
  userId
) {
  const response = await fetch(
    `${PROFILE_API}/getProfileStats.php?user_id=${Number(
      userId
    )}`
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load profile statistics.'
    );
  }

  return result.stats;
}