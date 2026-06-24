const { generate } = require('../utils/geminiClient');

/**
 * Evaluate an answer using Gemini AI or heuristic fallback.
 * Returns an object with scores, aiRemark, and suggestions.
 */
async function evaluateAnswer(questionText, userAnswer) {
  // Heuristic fallback when Gemini API key not set
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith('your_')) {
    const wordCount = (userAnswer || '').split(/\s+/).filter(Boolean).length;
    const clarity = Math.min(Math.round((wordCount / 50) * 8), 10);
    const relevance = Math.min(Math.round((wordCount / 40) * 7), 10);
    const depth = Math.min(Math.round((wordCount / 60) * 7), 10);
    const communication = Math.min(Math.round((wordCount / 45) * 8), 10);
    const overall = Math.round((clarity + relevance + depth + communication) / 4);

    return {
      scores: { clarity, relevance, depth, communication, overall },
      aiRemark: wordCount < 10
        ? 'Your answer is too brief. Try to elaborate more with examples.'
        : 'Decent attempt. Try to add specific examples and structured reasoning.',
      suggestions: [
        'Use the STAR method for behavioral questions.',
        'Provide specific metrics or outcomes where possible.',
      ],
    };
  }

  // Gemini API integration
  try {
    const prompt = `You are an expert interview coach. Evaluate this interview answer.\n\nQuestion: "${questionText}"\nAnswer: "${userAnswer}"\n\nRespond ONLY with valid JSON (no markdown fences):\n{\n  "scores": { "clarity": <0-10>, "relevance": <0-10>, "depth": <0-10>, "communication": <0-10>, "overall": <0-10> },\n  "aiRemark": "<2-3 sentence evaluation>",\n  "suggestions": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>"]\n}`;
    const { raw, json } = await generate(prompt);
    if (json) return json;
    // Fallback parsing raw response
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Gemini evaluation error:', err.message);
    // Return heuristic fallback on error
    const wordCount = (userAnswer || '').split(/\s+/).filter(Boolean).length;
    const clarity = Math.min(Math.round((wordCount / 50) * 8), 10);
    const relevance = Math.min(Math.round((wordCount / 40) * 7), 10);
    const depth = Math.min(Math.round((wordCount / 60) * 7), 10);
    const communication = Math.min(Math.round((wordCount / 45) * 8), 10);
    const overall = Math.round((clarity + relevance + depth + communication) / 4);
    return {
      scores: { clarity, relevance, depth, communication, overall },
      aiRemark: 'AI evaluation unavailable. Review your answer manually.',
      suggestions: ['Try to be more specific.'],
    };
  }
}

module.exports = {
  evaluateAnswer,
};
