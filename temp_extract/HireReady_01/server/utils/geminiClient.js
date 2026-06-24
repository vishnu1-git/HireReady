// utils/geminiClient.js
// Wrapper around @google/generative-ai for Gemini 1.5 Flash
// Returns raw Gemini response and parsed JSON if possible

const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Generate content using Gemini model.
 * @param {string} prompt Full prompt to send to Gemini.
 * @param {object} [options] Optional generation parameters.
 * @returns {Promise<{raw: string, json: object}>}
 */
async function generate(prompt, options = {}) {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash', ...options });
  const result = await model.generateContent(prompt);
  const raw = result.response.text();
  // Try to parse JSON from response (Gemini often returns pure JSON)
  let json = null;
  try {
    const cleaned = raw.replace(/```json\n?|```/g, '').trim();
    json = JSON.parse(cleaned);
  } catch (e) {
    // keep json as null – caller can handle fallback
  }
  return { raw, json };
}

module.exports = { generate };
