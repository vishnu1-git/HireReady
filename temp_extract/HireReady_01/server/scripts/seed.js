/**
 * Database seed script – populates the DB with sample data for development.
 * Run: node scripts/seed.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('../models/User');
const Profile = require('../models/Profile');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const InterviewQuestion = require('../models/InterviewQuestion');
const Job = require('../models/Job');
const CodingQuestion = require('../models/CodingQuestion');
const CodingResult = require('../models/CodingResult');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI || MONGO_URI.includes('<username>')) {
  console.error('❌ Please set MONGO_URI in server/.env before seeding.');
  process.exit(1);
}

const seedUsers = [
  { name: 'Admin User', email: 'admin@hireready.com', password: 'Admin@123', role: 'admin', emailVerified: true },
  { name: 'Mentor Kumar', email: 'mentor@hireready.com', password: 'Mentor@123', role: 'mentor', emailVerified: true },
  { name: 'Rahul Sharma', email: 'rahul@student.com', password: 'Student@123', role: 'student', emailVerified: true },
  { name: 'Priya Patel', email: 'priya@student.com', password: 'Student@123', role: 'student', emailVerified: true },
  { name: 'Arun Singh', email: 'arun@student.com', password: 'Student@123', role: 'student', emailVerified: true },
];

const seedAptitudeQuestions = [
  {
    text: 'If 3x + 7 = 22, what is the value of x?',
    category: 'quantitative',
    difficulty: 'easy',
    options: [
      { label: 'A', text: '3' },
      { label: 'B', text: '5' },
      { label: 'C', text: '7' },
      { label: 'D', text: '15' },
    ],
    correctOption: 'B',
    explanation: '3x + 7 = 22 → 3x = 15 → x = 5',
    tags: ['algebra', 'basic'],
    marks: 1,
  },
  {
    text: 'A train travels 240 km in 4 hours. What is its speed?',
    category: 'quantitative',
    difficulty: 'easy',
    options: [
      { label: 'A', text: '40 km/h' },
      { label: 'B', text: '50 km/h' },
      { label: 'C', text: '60 km/h' },
      { label: 'D', text: '80 km/h' },
    ],
    correctOption: 'C',
    explanation: 'Speed = Distance/Time = 240/4 = 60 km/h',
    tags: ['speed', 'distance'],
    marks: 1,
  },
  {
    text: 'Find the next number in the series: 2, 6, 12, 20, __',
    category: 'logical',
    difficulty: 'medium',
    options: [
      { label: 'A', text: '28' },
      { label: 'B', text: '30' },
      { label: 'C', text: '32' },
      { label: 'D', text: '24' },
    ],
    correctOption: 'B',
    explanation: 'Differences: 4, 6, 8, 10 → next term = 20 + 10 = 30',
    tags: ['series', 'pattern'],
    marks: 1,
  },
  {
    text: 'If APPLE is coded as ELPPA, then MANGO is coded as?',
    category: 'logical',
    difficulty: 'easy',
    options: [
      { label: 'A', text: 'OGNAM' },
      { label: 'B', text: 'GONMA' },
      { label: 'C', text: 'NAMGO' },
      { label: 'D', text: 'MANOG' },
    ],
    correctOption: 'A',
    explanation: 'The word is reversed: MANGO → OGNAM',
    tags: ['coding', 'decoding'],
    marks: 1,
  },
  {
    text: 'Choose the synonym of "Eloquent":',
    category: 'verbal',
    difficulty: 'medium',
    options: [
      { label: 'A', text: 'Nervous' },
      { label: 'B', text: 'Articulate' },
      { label: 'C', text: 'Silent' },
      { label: 'D', text: 'Confused' },
    ],
    correctOption: 'B',
    explanation: 'Eloquent means fluent and persuasive, which is close to Articulate.',
    tags: ['vocabulary', 'synonyms'],
    marks: 1,
  },
  {
    text: 'What is the time complexity of binary search?',
    category: 'technical',
    difficulty: 'easy',
    options: [
      { label: 'A', text: 'O(n)' },
      { label: 'B', text: 'O(n²)' },
      { label: 'C', text: 'O(log n)' },
      { label: 'D', text: 'O(1)' },
    ],
    correctOption: 'C',
    explanation: 'Binary search halves the search space each step → O(log n).',
    tags: ['dsa', 'algorithms'],
    marks: 1,
  },
  {
    text: 'In a pie chart, 25% of data is represented by how many degrees?',
    category: 'data_interpretation',
    difficulty: 'easy',
    options: [
      { label: 'A', text: '25°' },
      { label: 'B', text: '90°' },
      { label: 'C', text: '45°' },
      { label: 'D', text: '180°' },
    ],
    correctOption: 'B',
    explanation: '25% of 360° = 90°',
    tags: ['data', 'charts'],
    marks: 1,
  },
  {
    text: 'If A can do a work in 12 days and B in 18 days, how long will they take together?',
    category: 'quantitative',
    difficulty: 'medium',
    options: [
      { label: 'A', text: '6.2 days' },
      { label: 'B', text: '7.2 days' },
      { label: 'C', text: '8 days' },
      { label: 'D', text: '9 days' },
    ],
    correctOption: 'B',
    explanation: 'Combined rate = 1/12 + 1/18 = 5/36, time = 36/5 = 7.2 days',
    tags: ['work', 'time'],
    marks: 1,
  },
  {
    text: 'All roses are flowers. Some flowers are red. Therefore:',
    category: 'logical',
    difficulty: 'medium',
    options: [
      { label: 'A', text: 'All roses are red' },
      { label: 'B', text: 'Some roses may be red' },
      { label: 'C', text: 'No roses are red' },
      { label: 'D', text: 'All flowers are roses' },
    ],
    correctOption: 'B',
    explanation: 'We cannot conclude definitively, but it is possible that some roses are red.',
    tags: ['syllogism', 'reasoning'],
    marks: 1,
  },
  {
    text: 'Which data structure uses LIFO?',
    category: 'technical',
    difficulty: 'easy',
    options: [
      { label: 'A', text: 'Queue' },
      { label: 'B', text: 'Stack' },
      { label: 'C', text: 'Linked List' },
      { label: 'D', text: 'Array' },
    ],
    correctOption: 'B',
    explanation: 'Stack uses Last In First Out (LIFO) principle.',
    tags: ['dsa', 'fundamentals'],
    marks: 1,
  },
];

const seedInterviewQuestions = [
  {
    text: 'Tell me about yourself and your career aspirations.',
    category: 'hr',
    difficulty: 'easy',
    tags: ['introduction', 'self-assessment'],
    sampleAnswer: 'Start with education, mention relevant experience, state career goals.',
    evaluationCriteria: ['Structure', 'Relevance', 'Confidence', 'Clarity'],
  },
  {
    text: 'Explain the difference between var, let, and const in JavaScript.',
    category: 'technical',
    difficulty: 'easy',
    tags: ['javascript', 'fundamentals'],
    domain: 'frontend',
    sampleAnswer: 'var is function-scoped and hoisted. let is block-scoped. const is block-scoped and cannot be reassigned.',
    evaluationCriteria: ['Technical accuracy', 'Examples', 'Scope understanding'],
  },
  {
    text: 'Describe a situation where you had to deal with a difficult team member.',
    category: 'behavioral',
    difficulty: 'medium',
    tags: ['teamwork', 'conflict resolution'],
    sampleAnswer: 'Use STAR method: describe the Situation, Task, Action, and Result.',
    evaluationCriteria: ['STAR structure', 'Self-awareness', 'Outcome focus'],
  },
  {
    text: 'What is the difference between SQL and NoSQL databases?',
    category: 'technical',
    difficulty: 'medium',
    tags: ['databases', 'backend'],
    domain: 'backend',
    sampleAnswer: 'SQL uses structured schemas with tables, NoSQL uses flexible document/key-value models.',
    evaluationCriteria: ['Technical accuracy', 'Use case awareness', 'Depth'],
  },
  {
    text: 'How would you handle a situation where the project deadline is approaching and a critical feature is not ready?',
    category: 'situational',
    difficulty: 'medium',
    tags: ['project management', 'prioritization'],
    sampleAnswer: 'Assess impact, communicate with stakeholders, prioritize MVP, negotiate scope.',
    evaluationCriteria: ['Problem solving', 'Communication', 'Prioritization'],
  },
  {
    text: 'Explain the concept of closures in JavaScript with an example.',
    category: 'technical',
    difficulty: 'medium',
    tags: ['javascript', 'closures'],
    domain: 'frontend',
    sampleAnswer: 'A closure is a function that has access to variables in its outer lexical scope even after the outer function has returned.',
    evaluationCriteria: ['Definition accuracy', 'Working example', 'Practical use case'],
  },
  {
    text: 'What are your salary expectations?',
    category: 'hr',
    difficulty: 'easy',
    tags: ['negotiation', 'compensation'],
    sampleAnswer: 'Research market rates. Provide a range, not a fixed number. Show flexibility.',
    evaluationCriteria: ['Market awareness', 'Professionalism', 'Flexibility'],
  },
  {
    text: 'Design a URL shortening service like bit.ly. Walk me through your approach.',
    category: 'technical',
    difficulty: 'hard',
    tags: ['system design', 'architecture'],
    domain: 'backend',
    sampleAnswer: 'Discuss hashing, database schema, API design, scaling, caching, analytics.',
    evaluationCriteria: ['System thinking', 'Scalability', 'Trade-offs', 'Component design'],
  },
  {
    text: 'Tell me about a project you are most proud of.',
    category: 'behavioral',
    difficulty: 'easy',
    tags: ['projects', 'achievement'],
    sampleAnswer: 'Describe the project, your role, challenges, and the impact.',
    evaluationCriteria: ['Storytelling', 'Technical depth', 'Impact quantification'],
  },
  {
    text: 'What is the difference between REST and GraphQL APIs?',
    category: 'technical',
    difficulty: 'medium',
    tags: ['api', 'web development'],
    domain: 'fullstack',
    sampleAnswer: 'REST uses fixed endpoints with HTTP methods. GraphQL uses a single endpoint with queries.',
    evaluationCriteria: ['Accuracy', 'Trade-off analysis', 'Practical experience'],
  },
];

const seedJobs = [
  {
    title: 'Frontend Developer',
    company: 'TechCorp India',
    location: 'Bangalore',
    type: 'full-time',
    mode: 'hybrid',
    description: 'Build and maintain responsive web applications using React.js and modern JavaScript.',
    requirements: ['1+ years experience with React', 'Strong CSS/HTML skills', 'Git proficiency'],
    skills: ['React', 'JavaScript', 'CSS', 'Git'],
    experience: { min: 0, max: 2 },
    salary: { min: 400000, max: 800000, currency: 'INR', isDisclosed: true },
    domain: 'Technology',
    tags: ['frontend', 'react', 'fresher-friendly'],
  },
  {
    title: 'Backend Engineer',
    company: 'DataFlow Systems',
    location: 'Hyderabad',
    type: 'full-time',
    mode: 'onsite',
    description: 'Develop scalable APIs and microservices using Node.js and MongoDB.',
    requirements: ['Node.js/Express experience', 'MongoDB or PostgreSQL', 'REST API design'],
    skills: ['Node.js', 'MongoDB', 'Express', 'Docker'],
    experience: { min: 1, max: 3 },
    salary: { min: 600000, max: 1200000, currency: 'INR', isDisclosed: true },
    domain: 'Technology',
    tags: ['backend', 'node', 'api'],
  },
  {
    title: 'Data Analyst Intern',
    company: 'Analytics Pro',
    location: 'Mumbai',
    type: 'internship',
    mode: 'remote',
    description: 'Analyze datasets, create dashboards, and support business intelligence reporting.',
    requirements: ['Python or R proficiency', 'SQL knowledge', 'Data visualization skills'],
    skills: ['Python', 'SQL', 'Excel', 'Tableau'],
    experience: { min: 0, max: 1 },
    salary: { min: 15000, max: 25000, currency: 'INR', isDisclosed: true },
    domain: 'Data Science',
    tags: ['data', 'intern', 'remote'],
  },
  {
    title: 'Full Stack Developer',
    company: 'InnovateTech',
    location: 'Pune',
    type: 'full-time',
    mode: 'hybrid',
    description: 'Work on end-to-end development of web applications from UI to backend services.',
    requirements: ['React + Node.js', 'Database design', 'CI/CD familiarity'],
    skills: ['React', 'Node.js', 'PostgreSQL', 'AWS'],
    experience: { min: 1, max: 4 },
    salary: { min: 800000, max: 1500000, currency: 'INR', isDisclosed: true },
    domain: 'Technology',
    tags: ['fullstack', 'react', 'node'],
  },
  {
    title: 'ML Engineer',
    company: 'AI Solutions Ltd',
    location: 'Delhi NCR',
    type: 'full-time',
    mode: 'onsite',
    description: 'Build and deploy machine learning models for production systems.',
    requirements: ['Python + ML frameworks', 'Experience with model deployment', 'Strong math background'],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Docker', 'MLOps'],
    experience: { min: 2, max: 5 },
    salary: { min: 1200000, max: 2500000, currency: 'INR', isDisclosed: true },
    domain: 'AI/ML',
    tags: ['ml', 'ai', 'python'],
  },
];

const seedCodingQuestions = [
  {
    title: 'Two Sum (JavaScript)',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

### Input Format
Standard input contains two lines:
1. A JSON string of the array of numbers (e.g., \`[2,7,11,15]\`).
2. An integer target (e.g., \`9\`).

### Output Format
Print the indices as a JSON array string (e.g., \`[0,1]\`).`,
    difficulty: 'easy',
    tags: ['array', 'hash-table'],
    language: 'javascript',
    starterCode: `// Read standard input
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\\n');
const nums = JSON.parse(input[0]);
const target = parseInt(input[1]);

function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (map.has(diff)) {
            return [map.get(diff), i];
        }
        map.set(nums[i], i);
    }
    return [];
}

console.log(JSON.stringify(twoSum(nums, target)));`,
    testCases: [
      { input: '[2,7,11,15]\n9', output: '[0,1]', hidden: false },
      { input: '[3,2,4]\n6', output: '[1,2]', hidden: false },
      { input: '[3,3]\n6', output: '[0,1]', hidden: true }
    ],
    marks: 10
  },
  {
    title: 'Reverse a String (Python)',
    description: `Write a function that reverses a string. The input string is given as a string.

### Input Format
Standard input contains a single string.

### Output Format
Print the reversed string.`,
    difficulty: 'easy',
    tags: ['string'],
    language: 'python',
    starterCode: `import sys

def reverse_string(s: str) -> str:
    # Write your logic here
    return s[::-1]

if __name__ == '__main__':
    content = sys.stdin.read().strip()
    print(reverse_string(content))`,
    testCases: [
      { input: 'hello', output: 'olleh', hidden: false },
      { input: 'HireReady', output: 'ydaeReriH', hidden: false },
      { input: 'a', output: 'a', hidden: true }
    ],
    marks: 10
  },
  {
    title: 'Fibonacci Number (Java)',
    description: `The Fibonacci numbers, commonly denoted F(n) form a sequence, called the Fibonacci sequence, such that each number is the sum of the two preceding ones, starting from 0 and 1.
Given n, calculate F(n).

### Input Format
Standard input contains an integer n.

### Output Format
Print F(n).`,
    difficulty: 'easy',
    tags: ['math', 'recursion', 'dynamic-programming'],
    language: 'java',
    starterCode: `import java.util.Scanner;

public class Main {
    public static int fib(int n) {
        if (n <= 1) return n;
        int a = 0, b = 1;
        for (int i = 2; i <= n; i++) {
            int temp = a + b;
            a = b;
            b = temp;
        }
        return b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            System.out.print(fib(n));
        }
    }
}`,
    testCases: [
      { input: '2', output: '1', hidden: false },
      { input: '4', output: '3', hidden: false },
      { input: '9', output: '34', hidden: true }
    ],
    marks: 10
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Profile.deleteMany({}),
      AptitudeQuestion.deleteMany({}),
      InterviewQuestion.deleteMany({}),
      Job.deleteMany({}),
      CodingQuestion.deleteMany({}),
      CodingResult.deleteMany({}),
    ]);

    // Seed users
    console.log('👤 Seeding users...');
    const createdUsers = [];
    for (const userData of seedUsers) {
      const user = await User.create(userData); // pre-save hook will hash password
      createdUsers.push(user);

      // Create profile
      await Profile.create({
        user: user._id,
        skills: ['JavaScript', 'React', 'Node.js'],
        college: 'IIT Demo College',
        degree: 'B.Tech',
        graduationYear: 2025,
      });
    }
    console.log(`   ✅ ${createdUsers.length} users created`);

    // Seed aptitude questions
    console.log('📝 Seeding aptitude questions...');
    const aptQ = await AptitudeQuestion.insertMany(
      seedAptitudeQuestions.map((q) => ({ ...q, createdBy: createdUsers[0]._id }))
    );
    console.log(`   ✅ ${aptQ.length} aptitude questions created`);

    // Seed interview questions
    console.log('🎤 Seeding interview questions...');
    const intQ = await InterviewQuestion.insertMany(
      seedInterviewQuestions.map((q) => ({ ...q, createdBy: createdUsers[0]._id }))
    );
    console.log(`   ✅ ${intQ.length} interview questions created`);

    // Seed jobs
    console.log('💼 Seeding jobs...');
    const jobs = await Job.insertMany(
      seedJobs.map((j) => ({ ...j, postedBy: createdUsers[1]._id }))
    );
    console.log(`   ✅ ${jobs.length} jobs created`);

    // Seed coding questions
    console.log('💻 Seeding coding questions...');
    const codingQ = await CodingQuestion.insertMany(
      seedCodingQuestions.map((q) => ({ ...q, createdBy: createdUsers[0]._id }))
    );
    console.log(`   ✅ ${codingQ.length} coding questions created`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\nTest Credentials:');
    console.log('  Admin:   admin@hireready.com  / Admin@123');
    console.log('  Mentor:  mentor@hireready.com / Mentor@123');
    console.log('  Student: rahul@student.com    / Student@123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
