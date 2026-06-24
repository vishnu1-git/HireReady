import { interviewService } from '../services/interviewService';

let activeSessionId = null;

// Helper to get ideal keywords locally for UI tagging compatibility
export const getKeywordsForQuestion = (questionText) => {
  const q = questionText.toLowerCase();
  if (q.includes('virtual dom') || q.includes('react')) {
    return ['Virtual DOM', 'State diffing', 'Render cycle', 'Reconciliation'];
  } else if (q.includes('closures') || q.includes('javascript')) {
    return ['Lexical environment', 'Scope chain', 'Memory retention', 'Encapsulation'];
  } else if (q.includes('optimize') || q.includes('vitals')) {
    return ['Lazy loading', 'Web Vitals', 'Bundling', 'Code splitting'];
  } else if (q.includes('jwt') || q.includes('full-stack')) {
    return ['Stateless token', 'Signature verification', 'Local storage / Cookies', 'Session DB lookup'];
  } else if (q.includes('joins') || q.includes('sql')) {
    return ['Primary key matching', 'Intersection', 'Unions', 'Cartesian product'];
  } else {
    return ['Professional alignment', 'STAR framework', 'Conflict resolution', 'Continuous improvement'];
  }
};

// 1. RESUME PARSER SIMULATOR (kept for fallback / custom local actions)
export const parseResumeText = async (text, apiKey = null) => {
  // If we want local parsing fallback:
  const skillsDatabase = [
    'React', 'JavaScript', 'HTML', 'CSS', 'Python', 'Java', 'SQL', 'Node.js', 
    'Data Analysis', 'Tableau', 'C++', 'Git', 'Excel', 'UI/UX Design', 
    'Machine Learning', 'Communication', 'Problem Solving', 'Management'
  ];
  
  const foundSkills = [];
  const lowerText = text.toLowerCase();
  
  skillsDatabase.forEach(skill => {
    if (lowerText.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  });

  if (foundSkills.length === 0) {
    foundSkills.push('React', 'JavaScript', 'HTML/CSS', 'Problem Solving');
  }

  let level = 'Fresher';
  if (lowerText.includes('year') || lowerText.includes('experience') || lowerText.includes('internship')) {
    if (lowerText.includes('3 years') || lowerText.includes('5 years')) {
      level = 'Experienced';
    } else {
      level = 'Intermediate';
    }
  }

  const improvements = [
    'Add quantifiable metrics to project descriptions (e.g., "improved load time by 30%").',
    'Incorporate more action-oriented verbs (e.g., "Engineered", "Optimized", "Architected").',
    'Add a clear personal objective section at the top matching your target career role.',
    'Include links to active portfolios, GitHub repositories, or professional Certifications.'
  ];

  const shuffledImprovements = improvements.sort(() => 0.5 - Math.random()).slice(0, 3);

  return {
    skills: foundSkills,
    experienceLevel: level,
    improvements: shuffledImprovements,
    suggestedRoles: level === 'Fresher' ? ['Junior Frontend Developer', 'Software Engineer Trainee'] : ['Fullstack Engineer', 'Data Analyst']
  };
};

// 2. QUESTION GENERATOR (delegates to backend interview session start)
export const generateQuestions = async (track, skills = [], apiKey = null) => {
  // Map track to category and domain
  let category = 'technical';
  let domain = 'general';

  if (track.includes('Frontend')) {
    category = 'technical';
    domain = 'frontend';
  } else if (track.includes('Fullstack')) {
    category = 'technical';
    domain = 'fullstack';
  } else if (track.includes('Data')) {
    category = 'technical';
    domain = 'data_science';
  } else if (track.includes('Product')) {
    category = 'technical';
    domain = 'pm';
  } else if (track.includes('HR') || track.includes('General')) {
    category = 'hr';
    domain = 'general';
  }

  try {
    const res = await interviewService.startSession(category, 'medium', domain, 3);
    if (res.success && res.data) {
      activeSessionId = res.data.sessionId;
      return res.data.questions.map(q => q.text);
    }
  } catch (err) {
    console.error('Failed to start interview session on backend:', err);
  }

  // Local static questions fallback if backend fails
  const questionsBank = {
    'Frontend Development': [
      'What is the difference between Virtual DOM and Shadow DOM, and why does React use the Virtual DOM?',
      'Explain the concept of closures in JavaScript. How can closures lead to memory leaks and how do we prevent them?',
      'We saw you have interest in JavaScript/HTML. How do you optimize web applications for fast load times and better core web vitals?'
    ],
    'Fullstack Development': [
      'How do you manage sessions and state in a distributed full-stack architecture? Explain JWT vs Sessions.',
      'Describe a challenging backend bug you resolved. What logging and profiling tools did you employ to find it?',
      'What are database indexes? How do they work, and what are the trade-offs of adding too many indexes on a table?'
    ],
    'Data Analyst': [
      'What is the difference between data cleaning and data profiling? Detail some tools you use in your workflow.',
      'Explain the difference between Joins (Inner, Left, Right) and Unions in SQL with practical use-cases.',
      'How do you handle missing values or outliers in a dataset before visualizing or building insights?'
    ],
    'Product Management': [
      'Describe a product you use daily that is poorly designed. What changes would you make to double its engagement metrics?',
      'How do you prioritize features for a product roadmap when stakeholders have conflicting demands?',
      'If our user acquisition dropped by 15% week-over-week, walk me through the step-by-step metrics you would audit.'
    ],
    'General HR': [
      'Tell me about a time you worked on a project with a team member who was not contributing. How did you handle the situation?',
      'Where do you see yourself in 5 years? How does this role align with your personal and career growth milestones?',
      'Describe a time you received constructive criticism. How did you react and what changes did you make based on it?'
    ]
  };

  const selected = questionsBank[track] || questionsBank['General HR'];
  return selected;
};

// 3. ANSWER EVALUATOR (delegates to backend answer submission)
export const evaluateUserAnswer = async (question, answer, apiKey = null) => {
  if (activeSessionId) {
    try {
      const res = await interviewService.submitAnswer(activeSessionId, null, question, answer, 0);
      if (res.success && res.data && res.data.feedback) {
        const fb = res.data.feedback;
        return {
          score: (fb.scores?.overall || 5) * 10,
          feedback: fb.aiRemark || 'Good effort.',
          strengths: fb.suggestions?.[0] || 'Clear articulation of the basic concept.',
          improvements: fb.suggestions?.[1] || 'Could include more practical examples.',
          idealKeywords: getKeywordsForQuestion(question)
        };
      }
    } catch (err) {
      console.error('Failed to evaluate answer on backend:', err);
    }
  }

  // Local fallback evaluator
  const cleanAnswer = (answer || '').trim();
  const length = cleanAnswer.length;
  let score = 50;
  let feedback = '';
  let strengths = '';
  let improvements = '';
  const idealKeywords = getKeywordsForQuestion(question);
  const matched = idealKeywords.filter(kw => cleanAnswer.toLowerCase().includes(kw.toLowerCase()));
  const keywordRatio = matched.length / idealKeywords.length;

  if (length < 20) {
    score = 40 + Math.round(keywordRatio * 20);
    feedback = "Your answer is extremely brief. Interviewers expect detailed structural explanations using real examples.";
    strengths = "Expressed core intent.";
    improvements = "Elaborate your response. Aim for at least 2-3 complete sentences using professional jargon.";
  } else if (length < 80) {
    score = 65 + Math.round(keywordRatio * 20);
    feedback = "A good start, but misses deeper conceptual descriptions. You touched on the basic ideas but left out advanced keywords.";
    strengths = "Good base definition and correct flow of thought.";
    improvements = "Include technical terms like " + idealKeywords.slice(0, 2).join(', ') + " to demonstrate hands-on experience.";
  } else {
    score = 80 + Math.round(keywordRatio * 18);
    if (score > 98) score = 98;
    feedback = "Impressive, comprehensive answer! You explained the concepts methodically with a professional tone, addressing the core problem well.";
    strengths = "Highly professional vocabulary, deep explanation, and excellent length showing domain authority.";
    improvements = "Try to wrap up with a practical past project context where you implemented or resolved this specific item.";
  }

  return {
    score,
    feedback,
    strengths,
    improvements,
    idealKeywords
  };
};

export const getActiveSessionId = () => activeSessionId;
export const clearActiveSessionId = () => { activeSessionId = null; };
