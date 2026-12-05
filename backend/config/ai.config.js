import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PLACEHOLDER_KEYS = new Set([
  '',
  'your_actual_api_key',
  'your_gemini_api_key',
  'replace_me',
]);

let cachedClient = null;
let cachedApiKey = null;

export function getGeminiModel() {
  const model = process.env.GEMINI_MODEL?.trim();
  if (!model || model === 'your_supported_model_name') {
    const error = new Error(
      'Gemini model is not configured. Set GEMINI_MODEL in backend/.env.'
    );
    error.statusCode = 500;
    throw error;
  }
  return model;
}

export function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (PLACEHOLDER_KEYS.has(apiKey)) {
    const error = new Error(
      'Gemini API key is not configured. Set GEMINI_API_KEY in backend/.env.'
    );
    error.statusCode = 503;
    throw error;
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

export function getAIConfig() {
  return {
    client: getAIClient(),
    model: getGeminiModel(),
  };
}
