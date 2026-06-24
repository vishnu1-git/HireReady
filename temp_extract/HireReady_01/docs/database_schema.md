# Database Schema Design Specification

This document details the MongoDB Atlas database models designed using Mongoose schemas. 

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--|| PROFILES : has
    USERS ||--o{ INTERVIEW_SESSIONS : records
    USERS ||--o{ APTITUDE_RESULTS : completes
    USERS ||--o{ APPLICATIONS : submits
    USERS ||--o{ NOTIFICATIONS : receives
    PROFILES ||--|| RESUMES : links
    INTERVIEW_SESSIONS ||--o{ INTERVIEW_QUESTIONS : contains
    INTERVIEW_SESSIONS ||--|| INTERVIEW_FEEDBACK : has
    JOBS ||--o{ APPLICATIONS : receives
```

---

## 2. Collections Specification

### 1. Users
- **Description**: Central credentials registry.
- **Fields**:
  - `_id`: ObjectId (Primary Key)
  - `name`: String (Required, trimmed)
  - `email`: String (Required, unique, indexed)
  - `password`: String (Required, hashed via bcrypt)
  - `role`: String (Enum: `['student', 'mentor', 'admin']`, default: `'student'`)
  - `isVerified`: Boolean (Default: `false`)
  - `verificationToken`: String
  - `resetPasswordToken`: String
  - `resetPasswordExpire`: Date
  - `createdAt`: Date
- **Indexes**:
  - `email` (Unique, Ascending)

### 2. Profiles
- **Description**: Metadata details and skills of candidate or mentor user profile.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required, unique)
  - `targetRole`: String (Default: `'Frontend Developer'`)
  - `education`: String
  - `skills`: `[String]` (Indexed)
  - `geminiApiKey`: String (Encrypted/plain, optional)
  - `cloudinaryResumeUrl`: String
  - `streak`: Number (Default: `0`)
  - `createdAt`: Date
- **Indexes**:
  - `user` (Unique, Ascending)
  - `skills` (Multikey Index)

### 3. Resumes
- **Description**: Scanned ATS resume text cache.
- **Fields**:
  - `_id`: ObjectId
  - `profile`: ObjectId (Ref: `Profiles`, Required)
  - `rawText`: String (Required)
  - `experienceLevel`: String (Enum: `['Fresher', 'Intermediate', 'Experienced']`)
  - `atsScore`: Number
  - `improvements`: `[String]`
  - `suggestedRoles`: `[String]`
  - `uploadedAt`: Date
- **Indexes**:
  - `profile` (Ascending)

### 4. InterviewSessions
- **Description**: Mock interview attempts log header.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required)
  - `track`: String (Required)
  - `score`: Number (Required)
  - `duration`: String (e.g. `'14 mins'`)
  - `status`: String (Enum: `['completed', 'abandoned']`)
  - `createdAt`: Date
- **Indexes**:
  - `user` (Ascending)
  - `track` (Ascending)

### 5. InterviewQuestions
- **Description**: Question-Answer pair logs for each interview session.
- **Fields**:
  - `_id`: ObjectId
  - `session`: ObjectId (Ref: `InterviewSessions`, Required)
  - `question`: String (Required)
  - `userAnswer`: String
  - `score`: Number
  - `feedback`: String
  - `strengths`: String
  - `improvements`: String
  - `idealKeywords`: `[String]`
- **Indexes**:
  - `session` (Ascending)

### 6. InterviewFeedback
- **Description**: Heuristics evaluation breakdown for final scores.
- **Fields**:
  - `_id`: ObjectId
  - `session`: ObjectId (Ref: `InterviewSessions`, Required, unique)
  - `commRating`: Number
  - `techRating`: Number
  - `starRating`: Number
- **Indexes**:
  - `session` (Unique, Ascending)

### 7. AptitudeTests
- **Description**: Central bank of Quantitative, Logical, and Verbal questions.
- **Fields**:
  - `_id`: ObjectId
  - `category`: String (Enum: `['Quantitative', 'Logical', 'Verbal']`, Required)
  - `difficulty`: String (Enum: `['Easy', 'Medium', 'Hard']`, Default: `'Medium'`)
  - `question`: String (Required)
  - `options`: `[String]` (Length exact 4, Required)
  - `correctIndex`: Number (Range 0-3, Required)
  - `explanation`: String (Required)
- **Indexes**:
  - `category` (Ascending)
  - `difficulty` (Ascending)

### 8. AptitudeResults
- **Description**: Timed test score log.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required)
  - `category`: String (Required)
  - `score`: Number (Required)
  - `correct`: Number
  - `total`: Number
  - `date`: Date
- **Indexes**:
  - `user` (Ascending)

### 9. GroupDiscussions
- **Description**: Group discussion session summary record.
- **Fields**:
  - `_id`: ObjectId
  - `topic`: String (Required)
  - `date`: Date
  - `participationScore`: Number (Required)
  - `eval`: String (Required)
- **Indexes**:
  - `topic` (Ascending)

### 10. DiscussionScores
- **Description**: User individual dialogue interjections metric logs.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required)
  - `gd`: ObjectId (Ref: `GroupDiscussions`, Required)
  - `attemptsCount`: Number
  - `totalWords`: Number
- **Indexes**:
  - `user` (Ascending)
  - `gd` (Ascending)

### 11. Jobs
- **Description**: Placements vacancies listings.
- **Fields**:
  - `_id`: ObjectId
  - `title`: String (Required)
  - `company`: String (Required)
  - `logo`: String
  - `location`: String (Required)
  - `type`: String (Enum: `['Full-time', 'Remote', 'Internship']`)
  - `salary`: String
  - `tags`: `[String]` (Indexed)
  - `badge`: String
  - `badgeColor`: String
  - `applicantsCount`: Number (Default: `0`)
  - `remote`: Boolean
  - `desc`: String (Required)
  - `createdAt`: Date
- **Indexes**:
  - `title` (Text Index)
  - `tags` (Multikey Index)

### 12. Applications
- **Description**: Submissions by candidates to jobs.
- **Fields**:
  - `_id`: ObjectId
  - `job`: ObjectId (Ref: `Jobs`, Required)
  - `user`: ObjectId (Ref: `Users`, Required)
  - `status`: String (Enum: `['Applied', 'Reviewing', 'Interview Scheduled', 'Hired', 'Rejected']`, Default: `'Applied'`)
  - `resumeUrl`: String
  - `appliedAt`: Date
- **Indexes**:
  - `job` (Ascending)
  - `user` (Ascending)

### 13. Leaderboards
- **Description**: Cache data of user scores aggregated monthly.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required, unique)
  - `overallScore`: Number
  - `aptitudeAvg`: Number
  - `interviewAvg`: Number
  - `streak`: Number
  - `rank`: Number
  - `updatedAt`: Date
- **Indexes**:
  - `rank` (Ascending)
  - `overallScore` (Descending)

### 14. Notifications
- **Description**: Message boxes alert logs.
- **Fields**:
  - `_id`: ObjectId
  - `user`: ObjectId (Ref: `Users`, Required)
  - `title`: String (Required)
  - `message`: String (Required)
  - `isRead`: Boolean (Default: `false`)
  - `createdAt`: Date
- **Indexes**:
  - `user` (Ascending)
  - `isRead` (Ascending)

### 15. AdminLogs
- **Description**: System operation audits trail logs.
- **Fields**:
  - `_id`: ObjectId
  - `admin`: ObjectId (Ref: `Users`, Required)
  - `action`: String (Required)
  - `details`: String
  - `ipAddress`: String
  - `timestamp`: Date
- **Indexes**:
  - `timestamp` (Descending)
