import bcrypt from "bcryptjs";

// In-memory mock storage
export const mockUsers = [
  {
    _id: "mock_user_default",
    username: "deepfocus_demo",
    email: "demo@deepfocus.edu",
    password: "", // Will hash a default "password" below
    isVerified: true,
    uninterestedArticles: [],
  }
];

// Hash a default password for the demo account
(async () => {
  const salt = await bcrypt.genSalt(10);
  mockUsers[0].password = await bcrypt.hash("password", salt);
})();

export const mockTasks = [
  {
    _id: "mock_task_1",
    user: "mock_user_default",
    text: "Finish the FYP viva preparation",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "mock_task_2",
    user: "mock_user_default",
    text: "Analyze machine learning search articles",
    completed: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  }
];

export const mockFocusSessions = [
  {
    _id: "mock_session_1",
    user: "mock_user_default",
    duration: 25,
    subject: "React Performance Optimization",
    createdAt: new Date().toISOString(),
  }
];

// ─── HELPER METHODS ───

// Users
export const findMockUserById = (id) => {
  return mockUsers.find(u => u._id === id);
};

export const findMockUserByEmailOrUsername = (value) => {
  const vLower = value.toLowerCase().trim();
  return mockUsers.find(u => u.email.toLowerCase() === vLower || u.username === value);
};

export const createMockUser = async (username, email, password) => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const newUser = {
    _id: `mock_user_${Date.now()}`,
    username,
    email,
    password: hashedPassword,
    isVerified: false,
    otp: null,
    otpExpires: null,
    uninterestedArticles: [],
    createdAt: new Date().toISOString(),
  };
  mockUsers.push(newUser);
  return newUser;
};

// Tasks
export const getMockTasksForUser = (userId) => {
  return mockTasks.filter(t => t.user === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const createMockTask = (userId, text) => {
  const newTask = {
    _id: `mock_task_${Date.now()}`,
    user: userId,
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  mockTasks.push(newTask);
  return newTask;
};

export const updateMockTask = (taskId, updates) => {
  const idx = mockTasks.findIndex(t => t._id === taskId);
  if (idx !== -1) {
    mockTasks[idx] = { ...mockTasks[idx], ...updates };
    return mockTasks[idx];
  }
  return null;
};

export const deleteMockTask = (taskId) => {
  const idx = mockTasks.findIndex(t => t._id === taskId);
  if (idx !== -1) {
    const deleted = mockTasks.splice(idx, 1);
    return deleted[0];
  }
  return null;
};

export const clearCompletedMockTasks = (userId) => {
  const initialLen = mockTasks.length;
  // Retain tasks that are not completed OR do not belong to the user
  const remaining = mockTasks.filter(t => !t.completed || t.user !== userId);
  mockTasks.length = 0;
  mockTasks.push(...remaining);
  return initialLen - mockTasks.length;
};

// Focus Sessions
export const getMockFocusStats = (userId) => {
  const sessions = mockFocusSessions.filter(s => s.user === userId);
  const tasks = mockTasks.filter(t => t.user === userId);
  const completedTasks = tasks.filter(t => t.completed).length;

  const totalMinutes = sessions.reduce((acc, curr) => acc + (curr.duration || 0), 0);

  // Compute mock streak and activity
  return {
    focusSessions: sessions.length,
    totalMinutes,
    tasksCompleted: completedTasks,
    streak: Math.min(sessions.length, 7),
    weeklyActivity: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day, i) => ({
      day,
      hours: i === new Date().getDay() ? Math.round((totalMinutes / 60) * 10) / 10 : 0
    })),
    topTopics: [
      { query: "React performance", count: 2 },
      { query: "Tailwind components", count: 1 }
    ]
  };
};

export const saveMockFocusSession = (userId, duration, subject) => {
  const newSession = {
    _id: `mock_session_${Date.now()}`,
    user: userId,
    duration,
    subject: subject || "Focus Session",
    createdAt: new Date().toISOString(),
  };
  mockFocusSessions.push(newSession);
  return newSession;
};
