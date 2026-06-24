const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const CodingQuestion = require('../models/CodingQuestion');
const CodingResult = require('../models/CodingResult');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { awardXP, updateStreak } = require('../utils/xpHelper');

// Helper to execute code via local child processes
const executeCode = async (language, code, stdin = '') => {
  const lang = language.toLowerCase();
  
  if (lang !== 'javascript' && lang !== 'python' && lang !== 'java') {
    throw new Error(`Unsupported language: ${language}`);
  }

  const id = uuidv4();
  const tempDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  if (lang === 'javascript') {
    return new Promise((resolve) => {
      const filePath = path.join(tempDir, `temp_${id}.js`);
      fs.writeFileSync(filePath, code);

      const child = spawn('node', [filePath]);
      let stdout = '';
      let stderr = '';

      if (stdin) {
        child.stdin.write(stdin);
        child.stdin.end();
      }

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      const timeout = setTimeout(() => {
        child.kill();
        resolve({ stdout, stderr: stderr + '\nExecution Timeout (5000ms exceeded)', code: 124, error: 'Execution Timeout' });
      }, 5500);

      child.on('close', (exitCode) => {
        clearTimeout(timeout);
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {}
        resolve({
          stdout,
          stderr,
          code: exitCode ?? 0,
          error: stderr && exitCode !== 0 ? stderr : ''
        });
      });

      child.on('error', (err) => {
        clearTimeout(timeout);
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {}
        resolve({
          stdout: '',
          stderr: `Failed to start Node process: ${err.message}`,
          code: 1,
          error: err.message
        });
      });
    });
  }

  if (lang === 'python') {
    return new Promise(async (resolve) => {
      const filePath = path.join(tempDir, `temp_${id}.py`);
      fs.writeFileSync(filePath, code);

      const commands = ['python', 'python3', 'py'];
      let child = null;
      let started = false;

      for (const cmd of commands) {
        try {
          child = spawn(cmd, [filePath]);
          started = await new Promise((resStart) => {
            child.on('error', () => resStart(false));
            setTimeout(() => resStart(true), 100);
          });
          if (started) break;
        } catch (e) {}
      }

      if (!started || !child) {
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {}
        return resolve({
          stdout: '',
          stderr: 'Python interpreter not found on local host system. Please install Python.',
          code: 127,
          error: 'Python not found'
        });
      }

      let stdout = '';
      let stderr = '';

      if (stdin) {
        child.stdin.write(stdin);
        child.stdin.end();
      }

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      const timeout = setTimeout(() => {
        child.kill();
        resolve({ stdout, stderr: stderr + '\nExecution Timeout (5000ms exceeded)', code: 124, error: 'Execution Timeout' });
      }, 5500);

      child.on('close', (exitCode) => {
        clearTimeout(timeout);
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {}
        resolve({
          stdout,
          stderr,
          code: exitCode ?? 0,
          error: stderr && exitCode !== 0 ? stderr : ''
        });
      });
    });
  }

  if (lang === 'java') {
    return new Promise((resolve) => {
      const javaDir = path.join(tempDir, `java_${id}`);
      if (!fs.existsSync(javaDir)) {
        fs.mkdirSync(javaDir, { recursive: true });
      }
      const filePath = path.join(javaDir, 'Main.java');
      fs.writeFileSync(filePath, code);

      const javac = spawn('javac', [filePath]);
      let compileErr = '';

      javac.stderr.on('data', (data) => {
        compileErr += data.toString();
      });

      javac.on('close', (compileCode) => {
        if (compileCode !== 0) {
          try {
            fs.rmSync(javaDir, { recursive: true, force: true });
          } catch (e) {}
          return resolve({
            stdout: '',
            stderr: compileErr || 'Java Compilation Error',
            code: compileCode ?? 1,
            error: compileErr || 'Compilation Error'
          });
        }

        const child = spawn('java', ['-cp', javaDir, 'Main']);
        let stdout = '';
        let stderr = '';

        if (stdin) {
          child.stdin.write(stdin);
          child.stdin.end();
        }

        child.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        child.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        const timeout = setTimeout(() => {
          child.kill();
          resolve({ stdout, stderr: stderr + '\nExecution Timeout (5000ms exceeded)', code: 124, error: 'Execution Timeout' });
        }, 5500);

        child.on('close', (exitCode) => {
          clearTimeout(timeout);
          try {
            fs.rmSync(javaDir, { recursive: true, force: true });
          } catch (e) {}
          resolve({
            stdout,
            stderr,
            code: exitCode ?? 0,
            error: stderr && exitCode !== 0 ? stderr : ''
          });
        });
      });
      
      javac.on('error', (err) => {
        try {
          fs.rmSync(javaDir, { recursive: true, force: true });
        } catch (e) {}
        resolve({
          stdout: '',
          stderr: `Failed to compile: Java environment (javac) not found. ${err.message}`,
          code: 127,
          error: err.message
        });
      });
    });
  }
};

// ─── Get All Problems ────────────────────────────────────────────────────────
exports.getProblems = asyncHandler(async (req, res) => {
  const { difficulty, tag } = req.query;
  const filter = { isActive: true };

  if (difficulty) filter.difficulty = difficulty.toLowerCase();
  if (tag) filter.tags = tag;

  const problems = await CodingQuestion.find(filter)
    .select('title description difficulty tags language starterCode marks')
    .sort({ createdAt: 1 })
    .lean();

  return sendSuccess(res, problems, 'Problems retrieved successfully.');
});

// ─── Get Problem By ID ───────────────────────────────────────────────────────
exports.getProblemById = asyncHandler(async (req, res) => {
  const question = await CodingQuestion.findById(req.params.id);
  if (!question || !question.isActive) {
    return sendError(res, 'Problem not found.', 404);
  }

  // Filter out hidden test cases for client response
  const sanitizedQuestion = question.toObject();
  sanitizedQuestion.testCases = question.testCases
    .filter(tc => !tc.hidden)
    .map((tc, index) => ({
      id: index + 1,
      input: tc.input,
      output: tc.output
    }));

  return sendSuccess(res, sanitizedQuestion, 'Problem details retrieved.');
});

// ─── Run Code (Custom Input) ─────────────────────────────────────────────────
exports.runCode = asyncHandler(async (req, res) => {
  const { language, code, stdin } = req.body;

  if (!language || !code) {
    return sendError(res, 'Language and code are required.', 400);
  }

  try {
    const result = await executeCode(language, code, stdin || '');
    return sendSuccess(res, result, 'Code execution completed.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
});

// ─── Submit Code (All Test Cases) ────────────────────────────────────────────
exports.submitCode = asyncHandler(async (req, res) => {
  const { questionId, language, code, timeTakenSeconds = 0 } = req.body;

  if (!questionId || !language || !code) {
    return sendError(res, 'QuestionId, language, and code are required.', 400);
  }

  const question = await CodingQuestion.findById(questionId);
  if (!question || !question.isActive) {
    return sendError(res, 'Question not found.', 404);
  }

  const testCases = question.testCases;
  const testResults = [];
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const execResult = await executeCode(language, code, tc.input);
      
      const passed = execResult.code === 0 && 
                     execResult.stdout.trim() === tc.output.trim() && 
                     !execResult.stderr;
      
      if (passed) passedCount++;

      testResults.push({
        caseId: i + 1,
        passed,
        runtimeMs: 0, // Piston doesn't guarantee accurate runtime, default to 0
        memoryKb: 0,
        error: execResult.stderr || execResult.error || (passed ? '' : 'Wrong Answer')
      });
    } catch (err) {
      testResults.push({
        caseId: i + 1,
        passed: false,
        runtimeMs: 0,
        memoryKb: 0,
        error: err.message
      });
    }
  }

  // Calculate score
  const totalScore = testCases.length > 0 
    ? Math.round((passedCount / testCases.length) * question.marks)
    : 0;

  // Get current attempts count
  const existingAttempts = await CodingResult.countDocuments({
    user: req.user._id,
    question: questionId
  });

  const codingResult = await CodingResult.create({
    user: req.user._id,
    question: questionId,
    submittedCode: code,
    language,
    testResults,
    totalScore,
    maxScore: question.marks,
    timeTakenSeconds,
    attempts: existingAttempts + 1
  });

  // Award XP if all test cases pass
  let xpAwarded = 0;
  if (passedCount === testCases.length && passedCount > 0) {
    const xpMap = { easy: 10, medium: 20, hard: 30 };
    xpAwarded = xpMap[question.difficulty?.toLowerCase()] || 10;
    await awardXP(req.user._id, xpAwarded, `Solved coding problem: ${question.title}`);
    await updateStreak(req.user._id);
  }

  return sendSuccess(res, {
    submissionId: codingResult._id,
    passedCount,
    totalCount: testCases.length,
    testResults,
    totalScore,
    maxScore: question.marks,
    xpAwarded,
  }, 'Submission completed and evaluated.');
});

// ─── Get Submissions ─────────────────────────────────────────────────────────
exports.getSubmissions = asyncHandler(async (req, res) => {
  const submissions = await CodingResult.find({ user: req.user._id })
    .populate('question', 'title difficulty')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, submissions, 'Submissions history retrieved.');
});

// ─── Get Leaderboard ─────────────────────────────────────────────────────────
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const pipeline = [
    {
      $group: {
        _id: '$user',
        totalSolved: { $sum: { $cond: [{ $eq: ['$totalScore', '$maxScore'] }, 1, 0] } },
        totalScore: { $sum: '$totalScore' },
        submissions: { $sum: 1 },
      }
    },
    { $sort: { totalSolved: -1, totalScore: -1 } },
    { $limit: 50 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        totalSolved: 1,
        totalScore: 1,
        submissions: 1,
        level: '$user.level',
        badges: '$user.badges',
      }
    }
  ];

  const leaderboard = await CodingResult.aggregate(pipeline);
  return sendSuccess(res, leaderboard, 'Leaderboard retrieved.');
});

