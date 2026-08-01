const CONTACT_API =
  'http://localhost/foodiehub-backend/api/contact/sendMessage.php';

export async function sendContactMessage(
  contactData
) {
  const response = await fetch(
    CONTACT_API,
    {
      method: 'POST',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify(
        contactData
      ),
    }
  );

  const responseText =
    await response.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    console.error(
      'Invalid server response:',
      responseText
    );

    throw new Error(
      'The server returned an invalid response.'
    );
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not send your message.'
    );
  }

  return result;
}