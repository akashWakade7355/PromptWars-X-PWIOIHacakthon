const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

async function postJson(path, body = {}) {
  if (!API_BASE_URL) {
    const configError = new Error(
      'Backend API URL is not configured. Set VITE_API_BASE_URL.'
    );
    configError.status = 0;
    configError.isTransient = false;
    throw configError;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    const networkError = new Error(
      'Unable to reach the LearnMate AI server. Please check that the backend is running.'
    );
    networkError.status = 0;
    networkError.isTransient = true;
    throw networkError;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const errorMessage =
      payload?.message ||
      `Request failed with status ${response.status}. Please try again.`;
    const httpError = new Error(errorMessage);
    httpError.status = response.status;
    httpError.isTransient = response.status === 429 || response.status === 503;
    throw httpError;
  }

  return payload.data;
}

export function startTutorSession() {
  return postJson('/api/tutor/session/start');
}

export function sendTutorMessage(sessionId, message) {
  return postJson('/api/tutor/session/message', { sessionId, message });
}

export function revealTutorSolution(sessionId) {
  return postJson('/api/tutor/session/solution', { sessionId });
}

export function resetTutorSession(sessionId) {
  return postJson('/api/tutor/session/reset', { sessionId });
}
