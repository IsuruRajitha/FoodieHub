const AUTH_API_URL =
  'http://localhost/foodiehub-backend/api/auth';

export async function registerUser(
  name,
  email,
  phone,
  password
) {
    console.log('Calling register API');
  const response = await fetch(
    `${AUTH_API_URL}/register.php`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        name,
        email,
        phone,
        password,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    return {
      success: false,
      message:
        data.message || 'Registration failed.',
    };
  }

  return data;
}
export async function loginUser(
  email,
  password
) {
  const response = await fetch(
    `${AUTH_API_URL}/login.php`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    return {
      success: false,
      message:
        data.message || 'Login failed.',
    };
  }

  return data;
}