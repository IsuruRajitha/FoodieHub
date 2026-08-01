const DASHBOARD_STATS_API =
  'http://localhost/foodiehub-backend/api/admin/getDashboardStats.php';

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

export async function getAdminDashboardStats() {
  const response = await fetch(
    DASHBOARD_STATS_API
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load dashboard statistics.'
    );
  }

  return result.stats;
}