import React, { useState, useEffect, useRef } from 'react';
import { AppContext } from './AppContext';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { resumeService } from '../services/resumeService';
import { aptitudeService } from '../services/aptitudeService';
import { interviewService } from '../services/interviewService';
import { gdService } from '../services/gdService';
import { adminService } from '../services/adminService';
import { getActiveSessionId, clearActiveSessionId } from '../utils/aiEngine';
import { io as socketIO } from 'socket.io-client';

export const AppProvider = ({ children }) => {
  // Theme management
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved || 'dark';
  });

  // User details
  const [user, setUser] = useState(null);

  // Resume parsed data
  const [resumeData, setResumeData] = useState(null);

  // Interview list (simplified history list)
  const [interviews, setInterviews] = useState([]);

  // Aptitude test history
  const [aptitudeHistory, setAptitudeHistory] = useState([]);

  // Group discussion logs
  const [gdRooms, setGdRooms] = useState([]);

  // Active quiz bank (compatibility or admin edit)
  const [aptitudeQuestions, setAptitudeQuestions] = useState([]);

  // Mentor review student gradings
  const [studentGradings, setStudentGradings] = useState([]);

  // All users (loaded for admins)
  const [mockAllUsers, setMockAllUsers] = useState([]);

  // Socket.io reference
  const socketRef = useRef(null);

  // Notifications state
  const [notifications, setNotifications] = useState([]);

  // Sync theme with HTML document class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync with Local Storage theme
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Load complete session data
  const loadUserSession = async () => {
    try {
      const meRes = await authService.getMe();
      if (meRes.success && meRes.data && meRes.data.user) {
        const dbUser = meRes.data.user;
        let targetRole = 'Frontend Developer';
        let skills = ['React', 'CSS', 'JavaScript'];

        // 1. Get profile data
        try {
          const profileRes = await profileService.getMyProfile();
          if (profileRes.success && profileRes.data.profile) {
            const profile = profileRes.data.profile;
            if (profile.preferredRoles && profile.preferredRoles.length > 0) {
              targetRole = profile.preferredRoles[0];
            }
            if (profile.skills && profile.skills.length > 0) {
              skills = profile.skills;
            }
          }
        } catch (e) {
          console.error('Failed to load profile details:', e);
        }

        // 2. Set User details on the frontend (mapping role 'student' -> 'candidate' for compatibility)
        const mappedUser = {
          _id: dbUser._id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role === 'student' ? 'candidate' : dbUser.role,
          targetRole,
          skills,
          geminiApiKey: ''
        };
        setUser(mappedUser);

        // 3. Get resume list
        try {
          const resList = await resumeService.getMyResumes();
          if (resList.success && resList.data.resumes && resList.data.resumes.length > 0) {
            const latestResume = resList.data.resumes[0];
            setResumeData({
              id: latestResume._id,
              skills: latestResume.keywords || [],
              experienceLevel: latestResume.atsScore >= 80 ? 'Experienced' : latestResume.atsScore >= 50 ? 'Intermediate' : 'Fresher',
              improvements: latestResume.suggestions || [],
              suggestedRoles: latestResume.atsScore >= 80 ? ['Senior Software Engineer'] : ['Junior Developer'],
            });
          } else {
            setResumeData(null);
          }
        } catch (e) {
          console.error('Failed to fetch resumes:', e);
        }

        // 4. Get interview sessions
        refreshInterviewList();

        // 5. Get aptitude test history
        refreshAptitudeList();

        // 6. Get GD list
        refreshGDList();

        // 7. If mentor/admin, load review queue
        if (dbUser.role === 'mentor' || dbUser.role === 'admin') {
          refreshReviewQueue();
          refreshAptitudeQuestionsAdmin();
        }

        // 8. If admin, load users
        if (dbUser.role === 'admin') {
          loadAllUsersAdmin();
        }
      }
    } catch (err) {
      console.error('Failed to validate session token:', err);
      logoutUser();
    }
  };

  const refreshInterviewList = async () => {
    try {
      const resInterviews = await interviewService.getMySessions(1, 100);
      if (resInterviews.success && resInterviews.data) {
        // Map backend interview list to the format expected by Dashboard and past interviews lists
        const mapped = resInterviews.data.map((session) => ({
          id: session._id,
          track: session.type === 'technical' ? `${session.domain.charAt(0).toUpperCase() + session.domain.slice(1)} Development` : `${session.type.toUpperCase()} Track`,
          date: new Date(session.createdAt).toISOString().split('T')[0],
          score: (session.overallScore || 0) * 10, // scale score out of 100
          duration: session.durationSeconds ? `${Math.round(session.durationSeconds / 60)} mins` : 'Active'
        }));
        setInterviews(mapped);
      }
    } catch (e) {
      console.error('Failed to load past interviews:', e);
    }
  };

  const refreshAptitudeList = async () => {
    try {
      const resApt = await aptitudeService.getMyResults(1, 100);
      if (resApt.success && resApt.data) {
        const mapped = resApt.data.map((r) => {
          const catMapping = {
            'quantitative': 'Quantitative',
            'logical': 'Logical',
            'verbal': 'Verbal',
            'technical': 'Technical',
            'data_interpretation': 'Data Interpretation'
          };
          return {
            id: r._id,
            category: catMapping[r.category] || r.category,
            score: r.score * 20, // scale score out of 100 (assuming 5 questions)
            correct: r.correct,
            total: r.totalQuestions,
            date: new Date(r.createdAt).toISOString().split('T')[0],
          };
        });
        setAptitudeHistory(mapped);
      }
    } catch (e) {
      console.error('Failed to load past aptitude scores:', e);
    }
  };

  const refreshGDList = async () => {
    try {
      // Find rooms where user participated or ended
      const resGD = await gdService.getRooms('completed', 1, 100);
      if (resGD.success && resGD.data) {
        const mapped = resGD.data.map((room) => ({
          id: room._id,
          topic: room.topic,
          date: new Date(room.createdAt).toISOString().split('T')[0],
          participationScore: 80, // placeholder since composite list is overall
          eval: room.description || 'Practice group discussion round.'
        }));
        setGdRooms(mapped);
      }
    } catch (e) {
      console.error('Failed to load past GD rooms:', e);
    }
  };

  const refreshReviewQueue = async () => {
    try {
      const resQueue = await interviewService.getReviewQueue(1, 100);
      if (resQueue.success && resQueue.data) {
        const mapped = resQueue.data.map((session) => ({
          id: session._id,
          studentName: session.user?.name || 'Unknown Student',
          role: 'Candidate',
          track: session.type === 'technical' ? `${session.domain.charAt(0).toUpperCase() + session.domain.slice(1)} Development` : `${session.type.toUpperCase()} Track`,
          date: new Date(session.updatedAt).toISOString().split('T')[0],
          status: session.reviewStatus === 'Graded' ? 'Graded' : 'Pending',
          recordedAnswers: [],
          feedback: session.mentorFeedback || '',
          rating: session.mentorRating || 0,
        }));
        setStudentGradings(mapped);
      }
    } catch (e) {
      console.error('Failed to load mentor review queue:', e);
    }
  };

  const loadAllUsersAdmin = async () => {
    try {
      const resUsers = await adminService.getUsers();
      if (resUsers.success && resUsers.data) {
        // Map to format expected by AdminDashboard
        const mapped = resUsers.data.map((u) => ({
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role === 'student' ? 'candidate' : u.role,
          isActive: u.isActive
        }));
        setMockAllUsers(mapped);
      }
    } catch (e) {
      console.error('Failed to load users list:', e);
    }
  };

  // Load user session on startup
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      localStorage.setItem('accessToken', token);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (localStorage.getItem('accessToken')) {
      loadUserSession();
    }
  }, []);

  // Handle auth-expired events globally
  useEffect(() => {
    const handleAuthExpired = () => {
      logoutUser();
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  // Register / Login Wrapper
  const loginUser = async (username, role, targetRole = 'Frontend Developer', password = 'Student@123', isRegister = false) => {
    let email = '';
    let name = username;
    if (username.includes('@')) {
      email = username;
      name = username.split('@')[0];
    } else if (username === 'Trinesh Sharma' || username === 'rahul') {
      email = 'rahul@student.com';
      password = 'Student@123';
    } else if (username === 'Dr. Rajesh Patil' || username === 'mentor') {
      email = 'mentor@hireready.com';
      password = 'Mentor@123';
    } else if (username === 'Sarah Connor' || username === 'admin') {
      email = 'admin@hireready.com';
      password = 'Admin@123';
    } else {
      // Derive email from input
      const cleanName = username.toLowerCase().replace(/[^a-z0-9]/g, '');
      const domain = role === 'mentor' ? 'mentor.com' : 'student.com';
      email = `${cleanName}@${domain}`;
    }

    try {
      let res;
      if (isRegister) {
        const dbRole = role === 'candidate' ? 'student' : role;
        res = await authService.register(name, email, password, dbRole);
      } else {
        res = await authService.login(email, password);
      }

      if (res.success) {
        if (res.data && res.data.accessToken) {
          await loadUserSession();
        }
        return { success: true, message: res.message || 'Success' };
      } else {
        return { success: false, message: res.message };
      }
    } catch (err) {
      console.error('Auth handler error:', err);
      return { success: false, message: err.message || 'Authentication failed' };
    }
  };

  // Logout wrapper
  const logoutUser = async () => {
    await authService.logout();
    setUser(null);
    setResumeData(null);
    setInterviews([]);
    setAptitudeHistory([]);
    setGdRooms([]);
    setStudentGradings([]);
    setMockAllUsers([]);
  };

  // Upload and parse resume on the backend
  const uploadAndParseResume = async (file) => {
    try {
      const res = await resumeService.uploadResume(file);
      if (res.success && res.data && res.data.resume) {
        const resume = res.data.resume;
        const mappedData = {
          id: resume._id,
          skills: resume.keywords || [],
          experienceLevel: resume.atsScore >= 80 ? 'Experienced' : resume.atsScore >= 50 ? 'Intermediate' : 'Fresher',
          improvements: resume.suggestions || [],
          suggestedRoles: resume.atsScore >= 80 ? ['Senior Software Engineer'] : ['Junior Developer'],
        };
        setResumeData(mappedData);

        // Save target skills back to user profile
        try {
          await profileService.updateMyProfile({
            skills: resume.keywords || [],
            experience: mappedData.experienceLevel,
          });
          setUser(prev => prev ? { ...prev, skills: resume.keywords || [] } : null);
        } catch (e) {
          console.error('Failed to sync profile skills after resume parsing:', e);
        }

        return mappedData;
      }
    } catch (err) {
      console.error('Failed to upload/analyze resume:', err);
      throw err;
    }
  };

  // Fetch interview details (with feedbacks) dynamically
  const getInterviewDetail = async (sessionId) => {
    try {
      const res = await interviewService.getSession(sessionId);
      if (res.success && res.data) {
        const session = res.data.session;
        const feedbacks = res.data.feedbacks || [];

        // Return mapped detailed scorecard object expected by FeedbackPage.jsx
        return {
          id: session._id,
          track: session.type === 'technical' ? `${session.domain.charAt(0).toUpperCase() + session.domain.slice(1)} Development` : `${session.type.toUpperCase()} Track`,
          date: new Date(session.createdAt).toISOString().split('T')[0],
          score: (session.overallScore || 0) * 10,
          duration: session.durationSeconds ? `${Math.round(session.durationSeconds / 60)} mins` : 'Active',
          questions: feedbacks.map((fb) => ({
            question: fb.questionText || 'Unknown Question',
            userAnswer: fb.userAnswer || '',
            feedback: fb.aiRemark || 'Good contribution.',
            score: (fb.scores?.overall || 5) * 10,
            strengths: fb.suggestions?.[0] || 'Concise explanation.',
            improvements: fb.suggestions?.[1] || 'Structure using STAR framework.',
            idealKeywords: fb.idealKeywords || [],
          })),
        };
      }
    } catch (e) {
      console.error('Failed to load interview details:', e);
      return null;
    }
  };

  // Add interview record (triggers completeSession at the end of quiz interview flow)
  const addInterviewRecord = async (track, questionsList, finalScore, minsTaken) => {
    const sessionId = getActiveSessionId();
    if (sessionId) {
      try {
        await interviewService.completeSession(sessionId);
        clearActiveSessionId();
        await refreshInterviewList();
        return sessionId;
      } catch (e) {
        console.error('Failed to complete interview session on backend:', e);
      }
    }
    return `int_${Date.now()}`;
  };

  // Aptitude test handlers
  const generateAptitudeTest = async (category) => {
    try {
      const dbCategory = category.toLowerCase();
      const res = await aptitudeService.generateTest(dbCategory, 'medium', 5);
      if (res.success && res.data) {
        const labelToIndex = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const mappedQuestions = res.data.questions.map((q) => ({
          id: q._id,
          category: category,
          question: q.text,
          options: (q.options || []).map(opt => opt.text),
          correctIndex: labelToIndex[q.correctOption] !== undefined ? labelToIndex[q.correctOption] : 0,
          explanation: q.explanation || 'No explanation provided.'
        }));
        return {
          testId: res.data.testId,
          questions: mappedQuestions
        };
      }
    } catch (e) {
      console.error('Failed to generate aptitude test:', e);
      return null;
    }
  };

  const submitAptitudeTest = async (testId, answers, category, difficulty, timeTakenSeconds) => {
    try {
      const res = await aptitudeService.submitTest(testId, answers, category, difficulty, timeTakenSeconds);
      if (res.success) {
        await refreshAptitudeList();
      }
      return res;
    } catch (e) {
      console.error('Failed to grade aptitude test:', e);
      throw e;
    }
  };

  // Group Discussion handlers
  const createGDRoom = async (topic) => {
    try {
      const categoryMapping = {
        'Impact of AI on Jobs': 'technology',
        'WFH vs Office Collaboration': 'social'
      };
      const dbCategory = categoryMapping[topic] || 'current_affairs';

      const res = await gdService.createRoom({
        topic,
        description: `Practice session on ${topic}`,
        category: dbCategory,
        durationMinutes: 10,
        maxParticipants: 5,
        scheduledAt: new Date(),
        isPublic: true
      });
      if (res.success && res.data && res.data.room) {
        return res.data.room;
      }
    } catch (e) {
      console.error('Failed to create GD room:', e);
      throw e;
    }
  };

  const sendGDMessage = async (roomId, content) => {
    try {
      return gdService.sendMessage(roomId, content);
    } catch (e) {
      console.error('Failed to post GD message:', e);
      throw e;
    }
  };

  const endGDRoom = async (roomId) => {
    try {
      const res = await gdService.endDiscussion(roomId);
      if (res.success) {
        await refreshGDList();
      }
      return res;
    } catch (e) {
      console.error('Failed to end and evaluate GD boardroom:', e);
      throw e;
    }
  };

  // Mentor submit grade
  const gradeStudentSubmission = async (sessionId, rating, feedback, badgeAwarded) => {
    try {
      const res = await interviewService.gradeSession(sessionId, rating, feedback, badgeAwarded);
      if (res.success) {
        await refreshReviewQueue();
      }
    } catch (e) {
      console.error('Failed to grade student submission:', e);
    }
  };

  // Submit student recording mock
  const submitMockAnswer = async (studentName, track, recordedAnswers) => {
    const sessionId = getActiveSessionId() || localStorage.getItem('lastSessionId');
    if (sessionId) {
      try {
        await interviewService.submitSessionForReview(sessionId);
        if (user && (user.role === 'mentor' || user.role === 'admin')) {
          await refreshReviewQueue();
        }
      } catch (e) {
        console.error('Failed to submit session to mentor queue:', e);
      }
    }
  };

  // Compatibility score helper (dynamically calculated based on backend records)
  const getCareerReadinessScore = () => {
    let scoreTotal = 0;
    let counts = 0;
    
    if (resumeData) {
      scoreTotal += 85;
      counts += 1;
    } else {
      scoreTotal += 30; // base score if no resume uploaded yet
      counts += 1;
    }

    if (interviews.length > 0) {
      const avgInt = interviews.reduce((sum, item) => sum + item.score, 0) / interviews.length;
      scoreTotal += avgInt;
      counts += 1;
    }

    if (aptitudeHistory.length > 0) {
      const avgApt = aptitudeHistory.reduce((sum, item) => sum + item.score, 0) / aptitudeHistory.length;
      scoreTotal += avgApt;
      counts += 1;
    }

    if (gdRooms.length > 0) {
      const avgGd = gdRooms.reduce((sum, item) => sum + item.participationScore, 0) / gdRooms.length;
      scoreTotal += avgGd;
      counts += 1;
    }

    return counts > 0 ? Math.round(scoreTotal / counts) : 50;
  };

  const addAptitudeRecord = () => {};
  
  const addGDRecord = async (topic, score, evalText) => {
    await refreshGDList();
  };

  const refreshAptitudeQuestionsAdmin = async () => {
    try {
      const res = await aptitudeService.getAllQuestions();
      if (res.success && res.data) {
        setAptitudeQuestions(res.data);
      }
    } catch (e) {
      console.error('Failed to load aptitude questions bank:', e);
    }
  };

  const addAptitudeQuestion = async (newQuestion) => {
    try {
      const formatted = {
        text: newQuestion.question,
        category: newQuestion.category.toLowerCase(),
        difficulty: 'medium',
        options: newQuestion.options.map((opt, idx) => ({
          label: ['A', 'B', 'C', 'D'][idx],
          text: opt
        })),
        correctOption: ['A', 'B', 'C', 'D'][newQuestion.correctIndex],
        explanation: newQuestion.explanation
      };
      
      const res = await aptitudeService.createQuestion(formatted);
      if (res.success) {
        await refreshAptitudeQuestionsAdmin();
      }
    } catch (e) {
      console.error('Failed to create question:', e);
    }
  };

  const deleteAptitudeQuestion = async (id) => {
    try {
      const res = await aptitudeService.deleteQuestion(id);
      if (res.success) {
        await refreshAptitudeQuestionsAdmin();
      }
    } catch (e) {
      console.error('Failed to delete question:', e);
    }
  };

  const editAptitudeQuestion = () => {};

  // ── Socket.io: connect when user logs in, disconnect on logout ──────────────
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (user && token) {
      // Avoid duplicate connections
      if (socketRef.current && socketRef.current.connected) return;

      const socket = socketIO('http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
      });

      socket.on('connect', () => {
        console.log('🔌 Socket.io connected:', socket.id);
      });

      socket.on('notification', (notif) => {
        setNotifications(prev => [notif, ...prev.slice(0, 49)]);
        // Show browser notification if permitted
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(notif.title || 'HireReady', { body: notif.message, icon: '/favicon.ico' });
        }
      });

      socket.on('disconnect', () => {
        console.log('🔌 Socket.io disconnected');
      });

      socketRef.current = socket;
    } else {
      // Disconnect on logout
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    }

    return () => {
      if (socketRef.current && !user) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      user,
      loginUser,
      logoutUser,
      resumeData,
      setResumeData,
      interviews,
      addInterviewRecord,
      getInterviewDetail,
      aptitudeHistory,
      addAptitudeRecord,
      gdRooms,
      addGDRecord,
      aptitudeQuestions,
      addAptitudeQuestion,
      deleteAptitudeQuestion,
      editAptitudeQuestion,
      studentGradings,
      gradeStudentSubmission,
      submitMockAnswer,
      mockAllUsers,
      getCareerReadinessScore,
      uploadAndParseResume,
      generateAptitudeTest,
      submitAptitudeTest,
      createGDRoom,
      sendGDMessage,
      endGDRoom,
      notifications,
      socket: socketRef.current,
    }}>
      {children}
    </AppContext.Provider>
  );
};
