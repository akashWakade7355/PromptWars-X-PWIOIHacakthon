import { getAIConfig } from '../config/ai.config.js';

function mapGeminiError(err) {
  if (err?.statusCode) {
    return err;
  }

  const rawMessage = String(err?.message || '');
  const lower = rawMessage.toLowerCase();
  const status = err?.status || err?.code;

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api key not valid') ||
    lower.includes('api_key_invalid') ||
    lower.includes('invalid api key') ||
    lower.includes('permission denied')
  ) {
    const mapped = new Error(
      'Gemini authentication failed. Please verify GEMINI_API_KEY in backend/.env.'
    );
    mapped.statusCode = 401;
    return mapped;
  }

  if (
    status === 429 ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted')
  ) {
    const mapped = new Error(
      'Gemini API quota exceeded. Please try again later.'
    );
    mapped.statusCode = 429;
    return mapped;
  }

  if (
    status === 404 ||
    lower.includes('model') && (lower.includes('not found') || lower.includes('not supported'))
  ) {
    const mapped = new Error(
      'Configured Gemini model is unavailable. Please check GEMINI_MODEL in backend/.env.'
    );
    mapped.statusCode = 502;
    return mapped;
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused') ||
    lower.includes('etimedout') ||
    lower.includes('network')
  ) {
    const mapped = new Error(
      'Unable to reach the Gemini API due to a network error.'
    );
    mapped.statusCode = 503;
    return mapped;
  }

  const mapped = new Error('Failed to generate a response from Gemini.');
  mapped.statusCode = 502;
  return mapped;
}

export async function generateAIResponse(prompt, options = {}) {
  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    const error = new Error('Prompt must be a non-empty string.');
    error.statusCode = 400;
    throw error;
  }

  const { client, model } = getAIConfig();
  const { systemInstruction, responseMimeType, temperature } = options;

  const config = {};
  if (systemInstruction) {
    config.systemInstruction = systemInstruction;
  }
  if (responseMimeType) {
    config.responseMimeType = responseMimeType;
  }
  if (typeof temperature === 'number') {
    config.temperature = temperature;
  }

  try {
    const requestPayload = {
      model,
      contents: prompt.trim(),
    };
    if (Object.keys(config).length > 0) {
      requestPayload.config = config;
    }

    const response = await client.models.generateContent(requestPayload);

    const text = response?.text?.trim();
    if (!text) {
      const error = new Error('Gemini returned an empty response.');
      error.statusCode = 502;
      throw error;
    }

    return text;
  } catch (err) {
    throw mapGeminiError(err);
  }
}
