import React from 'react';
import { Container, Alert } from 'react-bootstrap';

const LessonPage = () => {
  return (
    <Container className="py-5">
      <Alert variant="info">
        <h4>Lesson Page</h4>
        <p>This page will display individual lessons with video content, text materials, and interactive elements.</p>
        <p>Currently under development as part of the AI-Powered LMS.</p>
      </Alert>
    </Container>
  );
};

export default LessonPage;