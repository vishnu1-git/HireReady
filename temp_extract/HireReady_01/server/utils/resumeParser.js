/**
 * resumeParser.js
 * ----------------
 * Parses raw resume text (extracted from PDF/DOC) and extracts key sections.
 * Returns an object containing:
 *   - technicalSkills: []
 *   - education: []
 *   - projects: []
 *   - certifications: []
 *   - experienceKeywords: []
 *   - atsScore: number (0‑100 weighted score)
 */

function extractSection(text, heading) {
  const regex = new RegExp(`${heading}\s*[:\-]?\s*([\s\S]*?)(?=\n\s*[A-Z][a-z]+\s*[:\-]?|$)`, 'i');
  const match = text.match(regex);
  if (!match) return [];
  // Split by line breaks, commas or semicolons and trim empty values
  return match[1]
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function computeWeightedScore(sections) {
  // Weights (must sum to 100)
  const weights = {
    technicalSkills: 0.5,
    education: 0.15,
    projects: 0.2,
    certifications: 0.1,
    experienceKeywords: 0.05,
  };

  // Simple heuristic: presence of each item contributes equally within its category.
  // For demo purposes we normalise each category to a max of 1.
  let score = 0;
  Object.entries(sections).forEach(([key, items]) => {
    if (!weights[key]) return;
    const normalized = items.length ? 1 : 0; // binary presence
    score += normalized * weights[key] * 100;
  });
  // Clamp 0‑100
  return Math.round(Math.min(Math.max(score, 0), 100));
}

function parseResumeText(rawText) {
  const lower = rawText.toLowerCase();
  const technicalSkills = extractSection(lower, 'skills');
  const education = extractSection(lower, 'education');
  const projects = extractSection(lower, 'projects');
  const certifications = extractSection(lower, 'certifications');
  const experienceKeywords = extractSection(lower, 'experience');

  const atsScore = computeWeightedScore({
    technicalSkills,
    education,
    projects,
    certifications,
    experienceKeywords,
  });

  return {
    technicalSkills,
    education,
    projects,
    certifications,
    experienceKeywords,
    atsScore,
  };
}

module.exports = { parseResumeText };
