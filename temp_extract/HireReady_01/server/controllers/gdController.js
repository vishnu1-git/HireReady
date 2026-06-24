const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');
const GroupDiscussion = require('../models/GroupDiscussion');
const DiscussionScore = require('../models/DiscussionScore');
const { v4: uuidv4 } = require('uuid'); // for roomCode generation

/**
 * GET /api/gd/topics
 * Return list of available (scheduled) discussion topics.
 */
const getAvailableTopics = asyncHandler(async (req, res) => {
  const topics = await GroupDiscussion.find({ status: 'scheduled', isDeleted: { $ne: true } })
    .select('topic description category scheduledAt')
    .lean();
  sendSuccess(res, topics, 'Available topics fetched');
});

/**
 * POST /api/gd/schedule
 * Create a new discussion session (room).
 * Expected body: { topic, description?, category?, scheduledAt?, durationMinutes?, maxParticipants? }
 */
const scheduleDiscussion = asyncHandler(async (req, res) => {
  const {
    topic,
    description = '',
    category = 'general',
    scheduledAt,
    durationMinutes = 30,
    maxParticipants = 10,
  } = req.body;

  const roomCode = uuidv4().split('-')[0]; // short code

  const discussion = await GroupDiscussion.create({
    topic,
    description,
    category,
    scheduledAt,
    durationMinutes,
    maxParticipants,
    createdBy: req.user.id,
    roomCode,
    status: 'scheduled',
  });

  sendSuccess(res, discussion, 'Discussion scheduled');
});

/**
 * POST /api/gd/:id/join
 * Add current user to participants list.
 */
const joinDiscussion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const discussion = await GroupDiscussion.findById(id);
  if (!discussion) return sendError(res, 'Discussion not found', 404);

  // prevent duplicate join
  const already = discussion.participants.find(p => p.user.toString() === req.user.id);
  if (already) {
    return sendSuccess(res, { roomCode: discussion.roomCode }, 'Already joined');
  }

  discussion.participants.push({ user: req.user.id, role: 'participant' });
  await discussion.save();
  sendSuccess(res, { roomCode: discussion.roomCode }, 'Joined discussion');
});

/**
 * POST /api/gd/:id/message
 * Append a message to the discussion.
 * Body: { content }
 */
const postMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  if (!content) return sendError(res, 'Message content required', 400);

  const discussion = await GroupDiscussion.findById(id);
  if (!discussion) return sendError(res, 'Discussion not found', 404);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  discussion.messages.push({
    user: req.user.id,
    content,
    wordCount,
    timestamp: new Date(),
  });
  await discussion.save();
  sendSuccess(res, null, 'Message posted');
});

/**
 * GET /api/gd/:roomCode/transcript
 * Return full transcript for a room.
 */
const getTranscript = asyncHandler(async (req, res) => {
  const { roomCode } = req.params;
  const discussion = await GroupDiscussion.findOne({ roomCode })
    .populate('messages.user', 'name email')
    .lean();
  if (!discussion) return sendError(res, 'Discussion not found', 404);

  const transcript = discussion.messages.map(m => ({
    user: m.user,
    content: m.content,
    timestamp: m.timestamp,
    wordCount: m.wordCount,
  }));

  sendSuccess(res, transcript, 'Transcript fetched');
});

/**
 * GET /api/gd/:roomCode/score
 * Retrieve or compute scoring for a user in a discussion.
 */
const getScore = asyncHandler(async (req, res) => {
  const { roomCode } = req.params;
  const discussion = await GroupDiscussion.findOne({ roomCode });
  if (!discussion) return sendError(res, 'Discussion not found', 404);

  let score = await DiscussionScore.findOne({ discussion: discussion._id, user: req.user.id });
  if (!score) {
    // simple placeholder scoring: participation = messages count, communication = word count
    const userMessages = discussion.messages.filter(m => m.user.toString() === req.user.id);
    const wordCount = userMessages.reduce((sum, m) => sum + (m.wordCount || 0), 0);
    const messageCount = userMessages.length;
    const participation = Math.min(messageCount, 10);
    const communication = Math.min(wordCount / 10, 10);
    // arbitrary weighting, overall is avg
    const overall = (participation + communication) / 2;
    score = await DiscussionScore.create({
      discussion: discussion._id,
      user: req.user.id,
      scores: {
        participation,
        communication,
        overall,
      },
      messageCount,
      totalWords: wordCount,
    });
  }
  sendSuccess(res, score, 'Score fetched');
});

/**
 * GET /api/gd/leaderboard
 * Top performers across all discussions.
 */
const getLeaderboard = asyncHandler(async (req, res) => {
  const top = await DiscussionScore.find()
    .sort({ 'scores.overall': -1 })
    .limit(10)
    .populate('user', 'name email')
    .populate('discussion', 'topic')
    .lean();
  const result = top.map(s => ({
    user: s.user,
    discussion: s.discussion?.topic,
    overall: s.scores.overall,
  }));
  sendSuccess(res, result, 'Leaderboard fetched');
});

/**
 * GET /api/gd
 * Get discussions list with filters and paging.
 */
const getRooms = asyncHandler(async (req, res) => {
  const { status = 'scheduled', page = 1, limit = 10 } = req.query;
  const filter = { isDeleted: { $ne: true } };
  if (status) filter.status = status;

  if (status === 'completed') {
    filter['participants.user'] = req.user.id;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [rooms, total] = await Promise.all([
    GroupDiscussion.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    GroupDiscussion.countDocuments(filter),
  ]);

  return sendPaginated(res, rooms, total, page, limit);
});

/**
 * GET /api/gd/:id
 * Get single discussion by ID.
 */
const getRoom = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const room = await GroupDiscussion.findById(id)
    .populate('createdBy', 'name email')
    .populate('participants.user', 'name email')
    .populate('messages.user', 'name email');

  if (!room) return sendError(res, 'Discussion not found', 404);
  sendSuccess(res, { room }, 'Discussion room fetched');
});

/**
 * POST /api/gd
 * Create a new discussion session (active by default for practicing).
 */
const createRoom = asyncHandler(async (req, res) => {
  const {
    topic,
    description = '',
    category = 'general',
    durationMinutes = 30,
    maxParticipants = 10,
  } = req.body;

  const roomCode = uuidv4().split('-')[0];

  const discussion = await GroupDiscussion.create({
    topic,
    description,
    category,
    scheduledAt: new Date(),
    durationMinutes,
    maxParticipants,
    createdBy: req.user.id,
    roomCode,
    status: 'active', // open for active simulation immediately
    participants: [{ user: req.user.id, role: 'moderator' }],
  });

  sendSuccess(res, { room: discussion }, 'Discussion scheduled and active', 201);
});

/**
 * POST /api/gd/:id/join
 */
const joinRoom = joinDiscussion;

/**
 * POST /api/gd/:id/message
 */
const sendMessage = postMessage;

/**
 * PUT /api/gd/:id/end
 * End discussion session and run Gemini communication score evaluation.
 */
const endDiscussion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const discussion = await GroupDiscussion.findById(id);
  if (!discussion) return sendError(res, 'Discussion not found', 404);

  discussion.status = 'completed';
  discussion.endedAt = new Date();

  // Populate users in messages to build transcripts
  const populatedDiscussion = await GroupDiscussion.findById(id).populate('messages.user', 'name');
  const userMessages = populatedDiscussion.messages.filter(
    (m) => m.user && m.user._id.toString() === req.user.id
  );

  const totalWords = userMessages.reduce((sum, m) => sum + (m.wordCount || 0), 0);
  const messageCount = userMessages.length;

  const transcript = populatedDiscussion.messages
    .map((m) => {
      const name = m.user ? m.user.name : 'Unknown';
      return `${name}: "${m.content}"`;
    })
    .join('\n');

  let evaluation;
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith('your_')) {
    const participation = Math.min(Math.round((messageCount / 3) * 8), 10);
    const communication = Math.min(Math.round((totalWords / 40) * 7), 10);
    const leadership = messageCount > 2 ? 8 : 5;
    const contentQuality = Math.min(Math.round((totalWords / 50) * 7), 10);
    const teamwork = totalWords > 30 ? 7 : 5;
    const overall = Math.round((participation + communication + leadership + contentQuality + teamwork) / 5);

    evaluation = {
      scores: { participation, communication, leadership, contentQuality, teamwork, overall },
      aiRemark: totalWords < 15
        ? 'Your contribution was too brief. Try to speak more and engage with the topics discussed.'
        : 'Good effort in the discussion. Try to refer more specifically to points raised by other candidates to show teamwork.',
      suggestions: [
        'Quote other candidates to establish reference and collaborative validation.',
        'Elaborate on technical definitions to improve content quality scores.',
      ]
    };
  } else {
    try {
      const { generate } = require('../utils/geminiClient');
      const prompt = `You are an expert communications coach. Evaluate the Candidate's performance in the following Group Discussion transcript.
Topic: "${discussion.topic}"
Transcript:
${transcript}

Candidate Name: "${req.user.name || 'Candidate'}"

Evaluate the candidate across these 5 dimensions (on a scale of 0 to 10):
1. participation (frequency/contribution level)
2. communication (clarity, vocabulary, articulation)
3. leadership (initiating, leading, or pacing the debate)
4. contentQuality (depth, relevance, logical arguments)
5. teamwork (collaboration, acknowledging and building on peer points)

Also provide an "overall" score (0-10), an "aiRemark" (2-3 sentences of constructive feedback), and 2-3 specific action-oriented "suggestions".

Respond ONLY with valid JSON in this exact format (do not use markdown backticks or fences):
{
  "scores": {
    "participation": <0-10>,
    "communication": <0-10>,
    "leadership": <0-10>,
    "contentQuality": <0-10>,
    "teamwork": <0-10>,
    "overall": <0-10>
  },
  "aiRemark": "<constructive feedback>",
  "suggestions": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>"]
}`;

      const { raw, json } = await generate(prompt);
      if (json) {
        evaluation = json;
      } else {
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        evaluation = JSON.parse(cleaned);
      }
    } catch (err) {
      console.error('Gemini GD evaluation failed, using fallback:', err.message);
      const participation = Math.min(Math.round((messageCount / 3) * 8), 10);
      const communication = Math.min(Math.round((totalWords / 40) * 7), 10);
      const leadership = messageCount > 2 ? 8 : 5;
      const contentQuality = Math.min(Math.round((totalWords / 50) * 7), 10);
      const teamwork = totalWords > 30 ? 7 : 5;
      const overall = Math.round((participation + communication + leadership + contentQuality + teamwork) / 5);

      evaluation = {
        scores: { participation, communication, leadership, contentQuality, teamwork, overall },
        aiRemark: 'AI evaluation failed. Review your performance manually.',
        suggestions: ['Practice speaking with more structured examples.'],
      };
    }
  }

  // Save the result to DiscussionScore
  let score = await DiscussionScore.findOne({ discussion: discussion._id, user: req.user.id });
  if (score) {
    score.scores = evaluation.scores;
    score.messageCount = messageCount;
    score.totalWords = totalWords;
    score.aiRemark = evaluation.aiRemark;
    score.suggestions = evaluation.suggestions;
    await score.save();
  } else {
    score = await DiscussionScore.create({
      discussion: discussion._id,
      user: req.user.id,
      scores: evaluation.scores,
      messageCount,
      totalWords,
      aiRemark: evaluation.aiRemark,
      suggestions: evaluation.suggestions,
      gradingMethod: 'ai',
    });
  }

  // Ensure user is marked as participant
  const already = discussion.participants.find(p => p.user.toString() === req.user.id);
  if (!already) {
    discussion.participants.push({ user: req.user.id, role: 'participant' });
  }

  await discussion.save();

  return sendSuccess(res, { room: discussion, scores: [score] }, 'Discussion ended and evaluated');
});

module.exports = {
  getRooms,
  getRoom,
  createRoom,
  joinRoom,
  sendMessage,
  endDiscussion,
  getAvailableTopics,
  getTranscript,
  getScore,
  getLeaderboard,
};
