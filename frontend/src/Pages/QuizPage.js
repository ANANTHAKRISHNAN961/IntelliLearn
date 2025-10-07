import React from 'react';
import { Container, Alert } from 'react-bootstrap';

const QuizPage = () => {
  return (
    <Container className="py-5">
      <Alert variant="warning">
        <h4>Quiz Page</h4>
        <p>This page will display interactive quizzes with multiple choice, true/false, and essay questions.</p>
        <p>Features will include timed quizzes, instant feedback, and ML-based performance analysis.</p>
        <p>Currently under development as part of the AI-Powered LMS.</p>
      </Alert>
    </Container>
  );
};

export default QuizPage;