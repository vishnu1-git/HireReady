const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// Multer config – store locally first, then optionally upload to Cloudinary
// Multer config – store locally first, then optionally upload to Cloudinary
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${req.user._id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Exported multer instance for route middleware
const upload = multer({ storage });

// ─── Upload Resume Handler ─────────────────────────────────────────────────────

const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 'No file uploaded.', 400);

  const filePath = req.file.path;
  const fileBuffer = fs.readFileSync(filePath);
  const ext = path.extname(req.file.originalname).toLowerCase();

  let rawText = '';
  if (ext === '.pdf') {
    const pdfParse = require('pdf-parse');
    rawText = (await pdfParse(fileBuffer)).text;
  } else {
    // Simple placeholder for DOC/DOCX – in production use a library like textract
    rawText = '';
  }

  const { parseResumeText } = require('../utils/resumeParser');
  const parsed = parseResumeText(rawText);

  const resume = await Resume.create({
    user: req.user._id,
    originalFilename: req.file.originalname,
    storagePath: filePath,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    parsedText: rawText,
    atsScore: parsed.atsScore,
    keywords: [...parsed.technicalSkills, ...parsed.experienceKeywords],
    status: 'parsed',
  });

  return sendSuccess(res, { resume, parsed }, 'Resume uploaded and parsed.');
});

// ─── Get My Resumes ──────────────────────────────────────────────────────────


// ─── Get My Resumes ──────────────────────────────────────────────────────────
const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
  return sendSuccess(res, { resumes }, 'Fetched user resumes.');
});

// ─── Get Single Resume ──────────────────────────────────────────────────────────
const getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) return sendError(res, 'Resume not found.', 404);
  return sendSuccess(res, { resume }, 'Fetched resume.');
});

// ─── Delete Resume ─────────────────────────────────────────────────────────────
const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!resume) return sendError(res, 'Resume not found.', 404);
  // Optionally remove file from storage
  try { if (fs.existsSync(resume.storagePath)) fs.unlinkSync(resume.storagePath); } catch (_) {}
  return sendSuccess(res, null, 'Resume deleted.');
});

module.exports = { upload, uploadResume, getMyResumes, getResume, deleteResume };
