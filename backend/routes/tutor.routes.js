import { Router } from 'express';
import {
  createSession,
  getSession,
  resetSession,
  MAX_TURNS,
  MAX_HINTS,
} from '../services/session.service.js';
import {
  INITIAL_TUTOR_GREETING,
  evaluateLearnerAnswer,
  processSessionMessage,
  revealSessionSolution,
} from '../services/tutor.service.js';

const router = Router();
const MAX_MESSAGE_LENGTH = 2000;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

router.post('/evaluate', async (req, res) => {
  const body = req.body;

  if (!isPlainObject(body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object.',
    });
  }

  const { message } = body;

  if (message === undefined || message === null) {
    return res.status(400).json({
      success: false,
      message: 'The "message" field is required.',
    });
  }

  if (typeof message !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'The "message" field must be a string.',
    });
  }

  const trimmed = message.trim();
  if (trimmed.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'The "message" field cannot be empty or whitespace only.',
    });
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `The "message" field must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    });
  }

  try {
    const evaluation = await evaluateLearnerAnswer(trimmed);
    return res.status(200).json({
      success: true,
      message: 'Learner response evaluated successfully',
      data: evaluation,
    });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: err?.message || 'An unexpected error occurred.',
    });
  }
});

router.post('/session/start', (req, res) => {
  const session = createSession();
  return res.status(201).json({
    success: true,
    data: {
      sessionId: session.sessionId,
      turnCount: session.turnCount,
      maxTurns: MAX_TURNS,
      hintCount: session.hintCount,
      maxHints: MAX_HINTS,
      clarificationUsed: session.clarificationUsed,
      isCompleted: session.isCompleted,
      tutorReply: INITIAL_TUTOR_GREETING,
    },
  });
});

router.post('/session/message', async (req, res) => {
  const body = req.body;

  if (!isPlainObject(body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object.',
    });
  }

  const { sessionId, message } = body;

  if (typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'A valid "sessionId" is required.',
    });
  }

  const session = getSession(sessionId);
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Tutor session not found.',
    });
  }

  if (message === undefined || message === null || typeof message !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'The "message" field must be a string.',
    });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `The "message" field must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    });
  }

  try {
    const result = await processSessionMessage(session, message);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: err?.message || 'An unexpected error occurred.',
    });
  }
});

router.post('/session/solution', (req, res) => {
  const body = req.body;

  if (!isPlainObject(body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object.',
    });
  }

  const { sessionId } = body;

  if (typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'A valid "sessionId" is required.',
    });
  }

  const session = getSession(sessionId);
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Tutor session not found.',
    });
  }

  try {
    const result = revealSessionSolution(session);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: err?.message || 'An unexpected error occurred.',
    });
  }
});

router.post('/session/reset', (req, res) => {
  const body = req.body;

  if (!isPlainObject(body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object.',
    });
  }

  const { sessionId } = body;

  if (typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'A valid "sessionId" is required.',
    });
  }

  try {
    const fresh = resetSession(sessionId);
    if (!fresh) {
      return res.status(404).json({
        success: false,
        message: 'Tutor session not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        sessionId: fresh.sessionId,
        turnCount: fresh.turnCount,
        maxTurns: MAX_TURNS,
        hintCount: fresh.hintCount,
        maxHints: MAX_HINTS,
        clarificationUsed: fresh.clarificationUsed,
        isCompleted: fresh.isCompleted,
        tutorReply: INITIAL_TUTOR_GREETING,
      },
    });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: err?.message || 'An unexpected error occurred.',
    });
  }
});

export default router;
