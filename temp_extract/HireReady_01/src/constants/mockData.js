// Default 15 Aptitude & Verbal Questions
export const DEFAULT_QUESTIONS = [
  // Quantitative Aptitude
  {
    id: 'q_1',
    category: 'Quantitative',
    question: 'A train 125 m long passes a man, running at 5 km/hr in the same direction in which the train is going, in 10 seconds. The speed of the train is:',
    options: ['45 km/hr', '50 km/hr', '54 km/hr', '55 km/hr'],
    correctIndex: 1,
    explanation: 'Relative speed = (125/10) m/s = 12.5 m/s = (12.5 * 18/5) km/hr = 45 km/hr. Let the speed of the train be x km/hr. Relative speed = x - 5 = 45. Hence, x = 50 km/hr.'
  },
  {
    id: 'q_2',
    category: 'Quantitative',
    question: 'A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:',
    options: ['Rs. 650', 'Rs. 690', 'Rs. 698', 'Rs. 700'],
    correctIndex: 2,
    explanation: 'S.I. for 1 year = Rs. (854 - 815) = Rs. 39. S.I. for 3 years = Rs. (39 * 3) = Rs. 117. Principal (Sum) = Amount after 3 years - S.I. for 3 years = Rs. (815 - 117) = Rs. 698.'
  },
  {
    id: 'q_3',
    category: 'Quantitative',
    question: 'Two pipes A and B can fill a tank in 20 and 30 minutes respectively. If both pipes are opened together, the time taken to fill the tank is:',
    options: ['12 minutes', '15 minutes', '25 minutes', '50 minutes'],
    correctIndex: 0,
    explanation: 'Part filled by A in 1 min = 1/20. Part filled by B in 1 min = 1/30. Together in 1 min = 1/20 + 1/30 = 5/60 = 1/12. So, they fill the tank in 12 minutes.'
  },
  {
    id: 'q_4',
    category: 'Quantitative',
    question: 'If log 27 = 1.431, then the value of log 9 is:',
    options: ['0.934', '0.945', '0.954', '0.958'],
    correctIndex: 2,
    explanation: 'log 27 = log(3^3) = 3 log 3 = 1.431. Thus log 3 = 1.431 / 3 = 0.477. Now, log 9 = log(3^2) = 2 log 3 = 2 * 0.477 = 0.954.'
  },
  {
    id: 'q_5',
    category: 'Quantitative',
    question: 'Find the average of all prime numbers between 30 and 50:',
    options: ['39.8', '40.2', '41.0', '41.8'],
    correctIndex: 0,
    explanation: 'Prime numbers between 30 and 50 are: 31, 37, 41, 43, 47. Sum = 31 + 37 + 41 + 43 + 47 = 199. Average = 199 / 5 = 39.8.'
  },
  // Logical Reasoning
  {
    id: 'l_1',
    category: 'Logical',
    question: 'Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?',
    options: ['(1/3)', '1/8', '2/8', '1/16'],
    correctIndex: 1,
    explanation: 'This is a simple division series; each number is half of the previous number. 2 / 2 = 1; 1 / 2 = 1/2; (1/2) / 2 = 1/4; (1/4) / 2 = 1/8.'
  },
  {
    id: 'l_2',
    category: 'Logical',
    question: 'SCD, TEF, UGH, ____, WKL. Choose the correct group:',
    options: ['CMN', 'VIJ', 'UJI', 'IJT'],
    correctIndex: 1,
    explanation: 'There are two alphabetical series here. The first letter is in alphabetical order: S, T, U, V, W. The second and third letters are consecutive pairs in alphabetical order: CD, EF, GH, IJ, KL. So, the missing term is VIJ.'
  },
  {
    id: 'l_3',
    category: 'Logical',
    question: 'Pointing to a photograph of a boy, Suresh said, "He is the son of the only son of my mother." How is Suresh related to that boy?',
    options: ['Brother', 'Uncle', 'Cousin', 'Father'],
    correctIndex: 3,
    explanation: 'The only son of Suresh\'s mother is Suresh himself. So, the boy is the son of Suresh. Thus Suresh is the boy\'s father.'
  },
  {
    id: 'l_4',
    category: 'Logical',
    question: 'If in a certain language, CHARCOAL is coded as 45162913, how is COAL coded?',
    options: ['4913', '4912', '4591', '4123'],
    correctIndex: 0,
    explanation: 'Matching letters to digits: C=4, H=5, A=1, R=6, C=4, O=9, A=1, L=3. Therefore, C=4, O=9, A=1, L=3, which codes to 4913.'
  },
  {
    id: 'l_5',
    category: 'Logical',
    question: 'Statement: All mangoes are golden. No golden things are sour. Which conclusion follows? I. All mangoes are sour. II. Golden things are not mangoes.',
    options: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows'],
    correctIndex: 3,
    explanation: 'Since "No golden things are sour" and "All mangoes are golden", no mangoes can be sour. Thus I is false. Also, since all mangoes are golden, some golden things are definitely mangoes, making II ("Golden things are not mangoes") false.'
  },
  // Verbal Ability
  {
    id: 'v_1',
    category: 'Verbal',
    question: 'Choose the word that is most nearly a synonym of the word: IMPROMPTU',
    options: ['Carefully planned', 'Spontaneous', 'Sluggish', 'Premeditated'],
    correctIndex: 1,
    explanation: 'Impromptu means done without being planned, organized, or rehearsed. Hence, "Spontaneous" is the closest synonym.'
  },
  {
    id: 'v_2',
    category: 'Verbal',
    question: 'Find the correctly spelt word from the options below:',
    options: ['Acommodate', 'Accomodate', 'Accommodate', 'Acomodate'],
    correctIndex: 2,
    explanation: 'The correct spelling is "Accommodate" (double "c" and double "m").'
  },
  {
    id: 'v_3',
    category: 'Verbal',
    question: 'Choose the word that is most nearly opposite (Antonym) to: BENEVOLENT',
    options: ['Charitable', 'Malevolent', 'Generous', 'Indifferent'],
    correctIndex: 1,
    explanation: 'Benevolent means well-meaning and kindly. Malevolent means having or showing a wish to do evil to others. They are direct antonyms.'
  },
  {
    id: 'v_4',
    category: 'Verbal',
    question: 'Fill in the blank: The manager was so ___ that he was never known to lose his temper.',
    options: ['equable', 'querulous', 'obstinate', 'volatile'],
    correctIndex: 0,
    explanation: 'Equable means even-tempered, calm, and not easily irritated, which matches the context perfectly. Volatile means unstable, querulous means complaining, and obstinate means stubborn.'
  },
  {
    id: 'v_5',
    category: 'Verbal',
    question: 'Spot the grammatical error in this sentence: "Neither of the two candidates (A) / have paid their subscription (B) / yet (C) / No error (D)"',
    options: ['Part A', 'Part B', 'Part C', 'Part D (No Error)'],
    correctIndex: 1,
    explanation: 'When "neither" is used as a subject, it takes a singular verb. "have paid" should be "has paid". Thus, the error lies in Part B.'
  }
];

// Seed Mock Data
export const SEED_INTERVIEWS = [
  {
    id: 'int_1',
    track: 'Frontend Development',
    date: '2026-05-20',
    score: 84,
    duration: '14 mins',
    questions: [
      {
        question: 'Explain the difference between state and props in React.',
        userAnswer: 'State is local data belonging to a component and can be changed. Props are parameters passed down from a parent component and are read-only inside the receiver.',
        feedback: 'Excellent crisp response. You clearly highlighted the difference in ownership and mutability.',
        score: 92
      },
      {
        question: 'What is the purpose of useEffect Hook?',
        userAnswer: 'It is used to do things like fetching data or setting timers. It runs after rendering.',
        feedback: 'Good, but could be more technical. You could mention dependency arrays and clean-up functions for unmounting.',
        score: 76
      }
    ]
  },
  {
    id: 'int_2',
    track: 'General HR',
    date: '2026-05-24',
    score: 78,
    duration: '9 mins',
    questions: [
      {
        question: 'Tell me about yourself.',
        userAnswer: 'I am a computer science student. I like coding in Javascript. I want to build great web apps.',
        feedback: 'A bit brief. Try using the Present-Past-Future structure to outline your active skills, academic milestones, and future alignment with our company.',
        score: 72
      },
      {
        question: 'Why should we hire you?',
        userAnswer: 'I am a very hard working person and a quick learner. I can solve React bugs fast.',
        feedback: 'Good emphasis on practical problem-solving. Make sure to back your quick learner claims with a specific past project example.',
        score: 84
      }
    ]
  }
];

export const SEED_APTITUDE_HISTORY = [
  { id: 'apt_1', category: 'Quantitative', score: 80, correct: 4, total: 5, date: '2026-05-21' },
  { id: 'apt_2', category: 'Logical', score: 60, correct: 3, total: 5, date: '2026-05-22' },
  { id: 'apt_3', category: 'Verbal', score: 100, correct: 5, total: 5, date: '2026-05-25' }
];

export const SEED_GD_ROOMS = [
  { id: 'gd_1', topic: 'Impact of AI on Jobs', date: '2026-05-23', participationScore: 85, eval: 'Maintained excellent structure and professional vocabulary. Validated peers thoughts.' },
  { id: 'gd_2', topic: 'Work from Home vs Office', date: '2026-05-25', participationScore: 78, eval: 'Good logical arguments on operational costs. Needs to step up turn-taking frequency.' }
];

export const SEED_MENTOR_SUBMISSIONS = [
  {
    id: 'sub_1',
    studentName: 'Trinesh Sharma',
    role: 'Candidate',
    track: 'React Development Mock',
    date: '2026-05-25',
    status: 'Pending',
    recordedAnswers: [
      { question: 'What is Virtual DOM?', answer: 'Virtual DOM is a copy of real DOM in memory. React modifies it first and then syncs with real DOM.' },
      { question: 'What are react hooks?', answer: 'Hooks let us use state and lifecycle methods without writing classes.' }
    ],
    feedback: '',
    rating: 0
  },
  {
    id: 'sub_2',
    studentName: 'Aishwarya Roy',
    role: 'Candidate',
    track: 'Data Analyst Mock',
    date: '2026-05-26',
    status: 'Graded',
    recordedAnswers: [
      { question: 'Explain Joins in SQL.', answer: 'Joins combine rows from tables. Inner joins matching values, Left joins all from left and matching from right.' },
      { question: 'What is pandas in python?', answer: 'Pandas is a data manipulation library. It has dataframes for handling tables.' }
    ],
    feedback: 'Fantastic analytical clarity. The definitions were spot on. Just practice slowing down your speaking pace slightly.',
    rating: 90
  }
];

// Jobs Seed Data (From JobBoard.jsx)
export const JOBS = [
  {
    id: 1, title: 'Software Engineer', company: 'Google', logo: 'G',
    location: 'Hyderabad, India', type: 'Full-time', salary: '₹18–28 LPA',
    posted: '2 days ago', tags: ['React', 'Node.js', 'Python'], badge: 'Hot',
    badgeColor: 'bg-red-500', applicants: 3200, match: 92, remote: false,
    desc: "Build next-gen products for Google's core infrastructure. Must have strong DSA skills."
  },
  {
    id: 2, title: 'Data Scientist', company: 'Microsoft', logo: 'M',
    location: 'Bengaluru, India', type: 'Full-time', salary: '₹16–24 LPA',
    posted: '1 day ago', tags: ['Python', 'ML', 'SQL'], badge: 'New',
    badgeColor: 'bg-emerald-500', applicants: 1850, match: 88, remote: true,
    desc: 'Drive data-driven decisions at scale using ML models and statistical analysis.'
  },
  {
    id: 3, title: 'Frontend Developer', company: 'Flipkart', logo: 'F',
    location: 'Bengaluru, India', type: 'Full-time', salary: '₹10–18 LPA',
    posted: '3 days ago', tags: ['React', 'TypeScript', 'CSS'], badge: null,
    badgeColor: '', applicants: 960, match: 95, remote: false,
    desc: 'Own the frontend experience for millions of shoppers across India.'
  },
  {
    id: 4, title: 'Product Manager', company: 'Zomato', logo: 'Z',
    location: 'Gurugram, India', type: 'Full-time', salary: '₹20–32 LPA',
    posted: '5 days ago', tags: ['Strategy', 'Analytics', 'Leadership'], badge: 'Urgent',
    badgeColor: 'bg-orange-500', applicants: 2100, match: 74, remote: false,
    desc: 'Lead product vision for our consumer-facing apps across 500+ cities.'
  },
  {
    id: 5, title: 'Backend Engineer', company: 'Swiggy', logo: 'S',
    location: 'Remote', type: 'Remote', salary: '₹12–20 LPA',
    posted: '1 week ago', tags: ['Go', 'Kafka', 'Kubernetes'], badge: null,
    badgeColor: '', applicants: 780, match: 81, remote: true,
    desc: 'Build robust microservices powering real-time food delivery infrastructure.'
  },
  {
    id: 6, title: 'ML Engineer', company: 'PhonePe', logo: 'P',
    location: 'Bengaluru, India', type: 'Full-time', salary: '₹15–22 LPA',
    posted: '4 days ago', tags: ['TensorFlow', 'PyTorch', 'Python'], badge: 'Hot',
    badgeColor: 'bg-red-500', applicants: 1540, match: 85, remote: false,
    desc: 'Build fraud detection and personalization models serving 400M+ users.'
  },
];

export const COMPANY_COLORS = {
  G: 'from-blue-500 to-green-400',
  M: 'from-blue-600 to-cyan-400',
  F: 'from-yellow-500 to-orange-400',
  Z: 'from-red-500 to-pink-500',
  S: 'from-orange-500 to-red-400',
  P: 'from-indigo-600 to-purple-500',
};

export const JOB_TYPES = ['All', 'Full-time', 'Remote', 'Internship'];
export const DOMAINS = ['All', 'Engineering', 'Data Science', 'Product', 'Design'];

// Leaderboard Seed Data (From Leaderboard.jsx)
export const MOCK_USERS = [
  { rank: 1, name: 'Arjun Mehta', college: 'IIT Bombay', score: 97, badge: 'Placement Pro', streak: 21, interviews: 14, aptitude: 98, change: 0 },
  { rank: 2, name: 'Priya Sharma', college: 'NIT Trichy', score: 94, badge: 'Interview Star', streak: 18, interviews: 12, aptitude: 95, change: 1 },
  { rank: 3, name: 'Rahul Verma', college: 'BITS Pilani', score: 91, badge: 'Logic Master', streak: 15, interviews: 10, aptitude: 93, change: -1 },
  { rank: 4, name: 'Sneha Patel', college: 'VIT Vellore', score: 88, badge: 'GD Champion', streak: 12, interviews: 9, aptitude: 90, change: 2 },
  { rank: 5, name: 'Karan Joshi', college: 'SRM University', score: 85, badge: 'Rising Star', streak: 10, interviews: 8, aptitude: 86, change: -2 },
  { rank: 6, name: 'Divya Nair', college: 'IIT Madras', score: 82, badge: 'Aptitude Ace', streak: 9, interviews: 7, aptitude: 89, change: 3 },
  { rank: 7, name: 'Aditya Rao', college: 'Manipal University', score: 79, badge: 'Consistent', streak: 7, interviews: 6, aptitude: 81, change: 0 },
  { rank: 8, name: 'Lakshmi K', college: 'PSG College', score: 76, badge: 'Grinder', streak: 6, interviews: 5, aptitude: 78, change: 1 },
  { rank: 9, name: 'Vikram Singh', college: 'Amity University', score: 73, badge: 'Hustler', streak: 5, interviews: 4, aptitude: 74, change: -1 },
  { rank: 10, name: 'Meera Krishnan', college: 'Anna University', score: 70, badge: 'Rookie', streak: 4, interviews: 4, aptitude: 71, change: 0 },
];

export const BADGE_COLORS = {
  'Placement Pro': 'from-yellow-500 to-amber-400',
  'Interview Star': 'from-purple-500 to-pink-400',
  'Logic Master': 'from-blue-500 to-cyan-400',
  'GD Champion': 'from-emerald-500 to-teal-400',
  'Rising Star': 'from-orange-500 to-red-400',
  'Aptitude Ace': 'from-indigo-500 to-violet-400',
  'Consistent': 'from-slate-500 to-slate-400',
  'Grinder': 'from-rose-500 to-pink-400',
  'Hustler': 'from-lime-500 to-green-400',
  'Rookie': 'from-sky-500 to-blue-400',
};

export const TABS = ['Overall', 'Aptitude', 'Interviews', 'Streak'];

// Group Discussion Boardroom topic scripts (From GroupDiscussion.jsx)
export const TOPIC_SCRIPTS = {
  'Impact of AI on Jobs': [
    { sender: 'amit', name: 'Amit (PM Consultant)', text: "I'll start. In my view, AI is not going to replace jobs; rather, it will replace people who don't know how to use AI. Historical shifts like industrialization showed that automation creates new sectors. We will see demand rise for prompt engineering and systems orchestration." },
    { sender: 'priya', name: 'Priya (Data Lead)', text: "I agree with Amit. However, we must not downplay the friction of this transition. While new technical jobs arise, low-skilled administrative and repetitive analytical jobs will face immediate displacement. Upskilling programs must run at a national level to balance this." },
    { sender: 'rohan', name: 'Rohan (React Developer)', text: "That is true. But even in high-skilled developer roles, AI tools like Copilot are doubling throughput. What used to take three frontend developers can now be built by one senior developer. This implies the total hiring headcount in software will definitely contract." },
    { sender: 'sneha', name: 'Sneha (HR Specialist)', text: "From an organizational standpoint, soft-skills will become the ultimate differentiator. Emotional intelligence, teamwork, and cultural management cannot be duplicated by language models. Recruiters will place a massive premium on candidate communication." }
  ],
  'WFH vs Office Collaboration': [
    { sender: 'sneha', name: 'Sneha (HR Specialist)', text: "Let's open the floor. WFH has dramatically reduced infrastructure overheads and increased job satisfaction. However, HR statistics show that remote onboarding leads to a faster turnover rate because candidates fail to develop deep cultural bonds." },
    { sender: 'rohan', name: 'Rohan (React Developer)', text: "I want to pitch in. For developers, remote work provides deep focused blocks without office interruptions. Commutes are exhausted. Our productivity index is higher. We do need physical sprints occasionally, but core delivery is perfect remote." },
    { sender: 'amit', name: 'Amit (PM Consultant)', text: "I have a divergent view. Strategic roadmapping and high-level product design suffer dramatically without whiteboards and coffee room interjections. Remote channels are too scheduled; we lose spontaneous, organic innovations." },
    { sender: 'priya', name: 'Priya (Data Lead)', text: "Adding to Amit's point, collaborative data operations require continuous cross-team checks. Standardizing tools helps, but hybrid structures (3 days office, 2 days remote) offer the most balanced compromise for data integrity." }
  ]
};
