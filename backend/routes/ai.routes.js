import { Router } from 'express';
import { generateAIResponse } from '../services/ai.service.js';

const router = Router();
const MAX_MESSAGE_LENGTH = 2000;

router.post('/test', async (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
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
    const aiResponse = await generateAIResponse(trimmed);
    return res.status(200).json({
      success: true,
      message: 'Gemini response generated successfully',
      data: {
        response: aiResponse,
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
