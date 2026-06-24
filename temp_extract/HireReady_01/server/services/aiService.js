/**
 * aiService.js — Gemini 1.5 Pro AI Service Layer for HireReady
 * All AI logic lives on the server. Never expose API keys to the client.
 */
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let model = null;

const getModel = () => {
  if (!model) {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith('your_')) {
      return null;
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }
  return model;
};

/**
 * Parse JSON from Gemini response — handles markdown fences gracefully.
 */
const safeParseJSON = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    const cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/gi, '')
      .trim();
    return JSON.parse(cleaned);
  }
};

/**
 * Generate an interview question based on role, domain, and previous questions.
 */
const generateInterviewQuestion = async ({ role, domain, type, questionNumber, previousQuestions = [] }) => {
  const m = getModel();
  if (!m) {
    // Fallback questions
    const fallbacks = [
      'Tell me about yourself and your career aspirations.',
      'What are your greatest strengths and weaknesses?',
      'Describe a challenging project you worked on and how you overcame obstacles.',
      'Where do you see yourself in 5 years?',
      'Why do you want to work for our company?',
    ];
    return { question: fallbacks[questionNumber % fallbacks.length], type: type || 'hr' };
  }

  const prevList = previousQuestions.slice(-3).join('; ');
  const prompt = `You are an expert interviewer at a top tech company. Generate ONE interview question.

Role: ${role || 'Software Developer'}
Domain: ${domain || 'General'}
Interview Type: ${type || 'technical'} (hr/technical/behavioral/situational)
Question Number: ${questionNumber || 1}
Previously asked (avoid repetition): ${prevList || 'None'}

Rules:
- Ask only ONE specific question
- Progressively increase depth as question number increases
- For technical: focus on ${domain} concepts, system design, or coding challenges
- For behavioral: use STAR-based scenarios
- For HR: cover motivation, culture fit, career goals

Respond ONLY with valid JSON (no markdown):
{"question": "<the question text>", "type": "<hr|technical|behavioral|situational>", "expectedKeywords": ["<kw1>", "<kw2>", "<kw3>"]}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    return safeParseJSON(text);
  } catch (err) {
    console.error('[aiService] generateInterviewQuestion error:', err.message);
    return { question: 'Describe a complex technical challenge you solved recently.', type: 'technical' };
  }
};

/**
 * Evaluate a candidate answer with scores and coaching remarks.
 */
const evaluateAnswer = async (questionText, userAnswer) => {
  const m = getModel();
  if (!m) {
    // Heuristic fallback
    const wordCount = (userAnswer || '').split(/\s+/).filter(Boolean).length;
    const base = Math.min(Math.round((wordCount / 50) * 8), 9);
    return {
      scores: { clarity: base, relevance: base, depth: base - 1, communication: base, overall: base },
      aiRemark: wordCount < 10
        ? 'Your answer is too brief. Elaborate with concrete examples.'
        : 'Good attempt. Add specific metrics and structured reasoning for a stronger answer.',
      suggestions: ['Use the STAR method for behavioral questions.', 'Provide specific examples with outcomes.'],
      idealKeywords: [],
      strengthSummary: 'Shows understanding of core concepts.',
      improvementSummary: 'Could benefit from more structured delivery.',
    };
  }

  const prompt = `You are an expert interview coach. Evaluate this candidate answer.

Question: "${questionText}"
Answer: "${userAnswer}"

Provide detailed evaluation. Respond ONLY with valid JSON (no markdown fences):
{
  "scores": {
    "clarity": <0-10>,
    "relevance": <0-10>,
    "depth": <0-10>,
    "communication": <0-10>,
    "overall": <0-10>
  },
  "aiRemark": "<2-3 sentence professional coaching feedback>",
  "suggestions": ["<actionable suggestion 1>", "<actionable suggestion 2>", "<actionable suggestion 3>"],
  "idealKeywords": ["<keyword1>", "<keyword2>", "<keyword3>", "<keyword4>"],
  "strengthSummary": "<1 sentence on what was done well>",
  "improvementSummary": "<1 sentence on main area to improve>"
}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    return safeParseJSON(text);
  } catch (err) {
    console.error('[aiService] evaluateAnswer error:', err.message);
    const wordCount = (userAnswer || '').split(/\s+/).filter(Boolean).length;
    const base = Math.min(Math.round((wordCount / 50) * 8), 9);
    return {
      scores: { clarity: base, relevance: base, depth: base - 1, communication: base, overall: base },
      aiRemark: 'AI evaluation temporarily unavailable. Score is based on response depth.',
      suggestions: ['Add specific examples.', 'Structure using STAR method.'],
      idealKeywords: [],
      strengthSummary: 'Showed effort in response.',
      improvementSummary: 'Could be more specific and structured.',
    };
  }
};

/**
 * Generate a comprehensive session summary from all feedback items.
 */
const generateSessionSummary = async ({ role, domain, feedbacks }) => {
  const m = getModel();

  const avgScore = feedbacks.length > 0
    ? Math.round(feedbacks.reduce((sum, f) => sum + (f.scores?.overall || 5), 0) / feedbacks.length * 10)
    : 50;

  if (!m) {
    return {
      overallScore: avgScore,
      readinessLevel: avgScore >= 80 ? 'Excellent' : avgScore >= 60 ? 'Good' : 'Needs Improvement',
      topStrengths: ['Shows enthusiasm', 'Communicates clearly'],
      topWeaknesses: ['Could add more technical depth', 'Structure answers using STAR method'],
      hireRecommendation: avgScore >= 75 ? 'Recommended' : 'Practice More',
      studyPlan: [`Study ${domain} fundamentals`, 'Practice behavioral questions using STAR', 'Review system design concepts'],
    };
  }

  const summaryData = feedbacks.map((f, i) => ({
    q: i + 1,
    question: f.questionText?.substring(0, 100),
    score: f.scores?.overall || 5,
    remark: f.aiRemark?.substring(0, 150),
  }));

  const prompt = `You are a placement expert. Generate a hiring assessment summary.

Role Being Interviewed: ${role || 'Software Developer'}
Domain: ${domain || 'General'}
Questions & Scores: ${JSON.stringify(summaryData)}
Average Score: ${avgScore}/100

Respond ONLY with valid JSON (no markdown):
{
  "overallScore": ${avgScore},
  "readinessLevel": "<Excellent|Good|Average|Needs Improvement>",
  "topStrengths": ["<strength1>", "<strength2>", "<strength3>"],
  "topWeaknesses": ["<weakness1>", "<weakness2>"],
  "hireRecommendation": "<Highly Recommended|Recommended|Practice More|Not Ready>",
  "studyPlan": ["<study tip 1>", "<study tip 2>", "<study tip 3>", "<study tip 4>"]
}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    return safeParseJSON(text);
  } catch (err) {
    console.error('[aiService] generateSessionSummary error:', err.message);
    return {
      overallScore: avgScore,
      readinessLevel: avgScore >= 80 ? 'Excellent' : avgScore >= 60 ? 'Good' : 'Needs Improvement',
      topStrengths: ['Shows communication skills', 'Attempts all questions'],
      topWeaknesses: ['Needs more technical depth', 'Should add concrete examples'],
      hireRecommendation: avgScore >= 75 ? 'Recommended' : 'Practice More',
      studyPlan: [`Practice ${domain} interview questions`, 'Study data structures and algorithms', 'Read system design resources'],
    };
  }
};

/**
 * Generate a personalized study roadmap for onboarding.
 */
const generateStudyRoadmap = async ({ name, targetRole, targetCompanies, cgpa, skills, weakAreas, targetDate }) => {
  const m = getModel();
  if (!m) {
    return {
      roadmap: [
        { week: 1, focus: 'DSA Fundamentals', tasks: ['Arrays & Strings', 'LinkedList basics', 'Stack & Queue'] },
        { week: 2, focus: 'Core CS Concepts', tasks: ['OOP Principles', 'Database Design', 'REST APIs'] },
        { week: 3, focus: 'Interview Prep', tasks: ['Mock technical interviews', 'Behavioral questions (STAR)', 'Company research'] },
        { week: 4, focus: 'Practice & Polish', tasks: ['LeetCode medium problems', 'Resume review', 'Aptitude tests'] },
      ],
      dailyTarget: '2-3 hours',
      priorityTopics: ['DSA', 'System Design', 'Behavioral Questions'],
      recommendedResources: ['LeetCode', 'InterviewBit', 'GeeksforGeeks', 'Cracking the Coding Interview'],
    };
  }

  const prompt = `Create a personalized placement preparation roadmap.

Student: ${name}
Target Role: ${targetRole}
Target Companies: ${targetCompanies?.join(', ') || 'General tech companies'}
CGPA: ${cgpa || 'N/A'}
Current Skills: ${skills?.join(', ') || 'General programming'}
Weak Areas: ${weakAreas?.join(', ') || 'Unknown'}
Target Interview Date: ${targetDate || '2-3 months from now'}

Create a practical week-by-week study roadmap. Respond ONLY with valid JSON:
{
  "roadmap": [
    {"week": 1, "focus": "<focus area>", "tasks": ["<task1>", "<task2>", "<task3>"]},
    {"week": 2, "focus": "<focus area>", "tasks": ["<task1>", "<task2>", "<task3>"]},
    {"week": 3, "focus": "<focus area>", "tasks": ["<task1>", "<task2>", "<task3>"]},
    {"week": 4, "focus": "<focus area>", "tasks": ["<task1>", "<task2>", "<task3>"]}
  ],
  "dailyTarget": "<hours per day>",
  "priorityTopics": ["<topic1>", "<topic2>", "<topic3>"],
  "recommendedResources": ["<resource1>", "<resource2>", "<resource3>"]
}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    return safeParseJSON(text);
  } catch (err) {
    console.error('[aiService] generateStudyRoadmap error:', err.message);
    return {
      roadmap: [
        { week: 1, focus: 'DSA Foundation', tasks: ['Arrays, Strings, HashMaps', 'Two Pointer techniques', 'Sorting algorithms'] },
        { week: 2, focus: `${targetRole} Core Skills`, tasks: ['Domain-specific concepts', 'Framework fundamentals', 'Project walkthrough prep'] },
        { week: 3, focus: 'Mock Interviews', tasks: ['5 mock technical interviews', '10 behavioral questions', 'Company-specific prep'] },
        { week: 4, focus: 'Final Polish', tasks: ['Aptitude tests', 'Resume optimization', 'Offer negotiation strategies'] },
      ],
      dailyTarget: '2-3 hours',
      priorityTopics: ['DSA', targetRole, 'Communication Skills'],
      recommendedResources: ['LeetCode', 'System Design Primer', 'STAR Interview Method'],
    };
  }
};

/**
 * Evaluate a group discussion session and generate participant scores.
 */
const evaluateGDSession = async ({ topic, transcript, participants }) => {
  const m = getModel();

  if (!m || !transcript || transcript.length === 0) {
    return participants.map(p => ({
      userId: p.userId,
      name: p.name,
      scores: { contentQuality: 7, communicationSkill: 7, leadershipDisplay: 6, teamCollaboration: 7, overall: 7 },
      strengths: 'Active participation shown.',
      improvements: 'Work on building on others\' points.',
      recommendation: 'Good',
    }));
  }

  const messages = transcript.slice(-30).map(m => `${m.senderName}: ${m.content}`).join('\n');

  const prompt = `Evaluate this group discussion session.

Topic: "${topic}"
Participants: ${participants.map(p => p.name).join(', ')}

Transcript (last 30 messages):
${messages}

Score each participant (0-10) on communication, content, leadership, and collaboration.
Respond ONLY with valid JSON:
{
  "participantScores": [
    {
      "name": "<participant name>",
      "scores": {"contentQuality": <0-10>, "communicationSkill": <0-10>, "leadershipDisplay": <0-10>, "teamCollaboration": <0-10>, "overall": <0-10>},
      "strengths": "<1 sentence>",
      "improvements": "<1 sentence>",
      "recommendation": "<Excellent|Good|Average|Needs Work>"
    }
  ],
  "topicCoverage": "<percentage 0-100>",
  "groupDynamics": "<brief assessment>",
  "winner": "<name of most effective participant>"
}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    const parsed = safeParseJSON(text);
    return parsed;
  } catch (err) {
    console.error('[aiService] evaluateGDSession error:', err.message);
    return {
      participantScores: participants.map(p => ({
        name: p.name,
        scores: { contentQuality: 7, communicationSkill: 7, leadershipDisplay: 6, teamCollaboration: 7, overall: 7 },
        strengths: 'Active participation.',
        improvements: 'More structured arguments needed.',
        recommendation: 'Good',
      })),
      topicCoverage: '70',
      groupDynamics: 'Balanced discussion with good engagement.',
      winner: participants[0]?.name || 'Unknown',
    };
  }
};

module.exports = {
  generateInterviewQuestion,
  evaluateAnswer,
  generateSessionSummary,
  generateStudyRoadmap,
  evaluateGDSession,
};
