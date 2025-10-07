import api from './api';

export const mlService = {
  // Get personalized recommendations
  getRecommendations: async () => {
    const response = await api.get('/ml/recommendations/');
    return response.data;
  },

  // Generate new recommendations
  generateRecommendations: async () => {
    const response = await api.post('/ml/recommendations/generate/');
    return response.data;
  },

  // Mark recommendation as clicked
  markRecommendationClicked: async (recommendationId) => {
    const response = await api.post(`/ml/recommendations/${recommendationId}/click/`);
    return response.data;
  },

  // Get next lesson recommendation
  getNextLesson: async (courseId) => {
    const response = await api.get(`/ml/courses/${courseId}/next-lesson/`);
    return response.data;
  },

  // Get user learning pattern
  getLearningPattern: async () => {
    const response = await api.get('/ml/learning-pattern/');
    return response.data;
  },

  // Record learning behavior
  recordBehavior: async (behaviorData) => {
    const response = await api.post('/ml/behavior/', behaviorData);
    return response.data;
  },

  // Start study session
  startSession: async (courseId) => {
    const response = await api.post('/ml/sessions/start/', { course: courseId });
    return response.data;
  },

  // End study session
  endSession: async (sessionId, performanceData) => {
    const response = await api.post(`/ml/sessions/${sessionId}/end/`, performanceData);
    return response.data;
  },

  // Get skill assessments
  getSkillAssessments: async () => {
    const response = await api.get('/ml/skills/');
    return response.data;
  },

  // Get learning analytics
  getAnalytics: async () => {
    const response = await api.get('/ml/analytics/');
    return response.data;
  },
};