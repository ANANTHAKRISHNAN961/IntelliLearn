import api from './api';

export const courseService = {
  // Get all courses with optional filters
  getCourses: async (params = {}) => {
    const response = await api.get('/courses/', { params });
    return response.data;
  },

  // Get course details
  getCourse: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('/courses/categories/');
    return response.data;
  },

  // Enroll in course
  enrollCourse: async (courseId) => {
    const response = await api.post(`/courses/${courseId}/enroll/`);
    return response.data;
  },

  // Get user enrollments
  getMyEnrollments: async () => {
    const response = await api.get('/courses/my-courses/');
    return response.data;
  },

  // Get lesson details
  getLesson: async (lessonId) => {
    const response = await api.get(`/courses/lessons/${lessonId}/`);
    return response.data;
  },

  // Complete lesson
  completeLesson: async (lessonId, timeSpent = 0) => {
    const response = await api.post(`/courses/lessons/${lessonId}/complete/`, {
      time_spent: timeSpent,
    });
    return response.data;
  },

  // Get quiz details
  getQuiz: async (quizId) => {
    const response = await api.get(`/courses/quizzes/${quizId}/`);
    return response.data;
  },

  // Submit quiz
  submitQuiz: async (quizId, answers) => {
    const response = await api.post(`/courses/quizzes/${quizId}/submit/`, {
      answers,
    });
    return response.data;
  },

  // Get course reviews
  getCourseReviews: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/reviews/`);
    return response.data;
  },

  // Add course review
  addReview: async (courseId, reviewData) => {
    const response = await api.post(`/courses/${courseId}/reviews/`, reviewData);
    return response.data;
  },
};