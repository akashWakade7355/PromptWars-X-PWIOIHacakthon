import { randomUUID } from 'crypto';

export const MAX_TURNS = 3;
export const MAX_HINTS = 2;

const sessions = new Map();

function createInitialSessionState(sessionId) {
  return {
    sessionId,
    turnCount: 0,
    hintCount: 0,
    clarificationUsed: false,
    isCompleted: false,
    isProcessing: false,
    understandingLabel: null,
    conversationHistory: [],
    lastEvaluation: null,
  };
}

export function createSession() {
  const sessionId = randomUUID();
  const session = createInitialSessionState(sessionId);
  sessions.set(sessionId, session);
  return session;
}

export function getSession(sessionId) {
  if (typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    return null;
  }
  return sessions.get(sessionId.trim()) || null;
}

export function resetSession(sessionId) {
  const existing = getSession(sessionId);
  if (!existing) {
    return null;
  }
  if (existing.isProcessing) {
    const error = new Error(
      'Cannot reset session while a response is being processed. Please wait.'
    );
    error.statusCode = 409;
    throw error;
  }
  const fresh = createInitialSessionState(existing.sessionId);
  sessions.set(existing.sessionId, fresh);
  return fresh;
}
