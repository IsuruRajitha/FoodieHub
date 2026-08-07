const GET_MESSAGES_API =
  'http://localhost/foodiehub-backend/api/admin/getMessages.php';

const UPDATE_MESSAGE_STATUS_API =
  'http://localhost/foodiehub-backend/api/admin/updateMessageStatus.php';

const DELETE_MESSAGE_API =
  'http://localhost/foodiehub-backend/api/admin/deleteMessage.php';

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

export async function getAdminMessages() {
  const response = await fetch(
    GET_MESSAGES_API
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not load messages.'
    );
  }

  return result.messages;
}

export async function updateAdminMessageStatus(
  messageId,
  status
) {
  const response = await fetch(
    UPDATE_MESSAGE_STATUS_API,
    {
      method: 'PUT',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        message_id: Number(messageId),
        status,
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not update message status.'
    );
  }

  return result;
}

export async function deleteAdminMessage(
  messageId
) {
  const response = await fetch(
    DELETE_MESSAGE_API,
    {
      method: 'DELETE',
      headers: {
        'Content-Type':
          'application/json',
      },
      body: JSON.stringify({
        message_id: Number(messageId),
      }),
    }
  );

  const result =
    await readJsonResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        'Could not delete the message.'
    );
  }

  return result;
}