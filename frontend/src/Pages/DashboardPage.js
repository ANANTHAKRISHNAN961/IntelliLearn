import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import NavBar from '../Components/NavBar';
import Footer from '../Components/Footer';
import OverallProgress from '../Components/OverallProgress'; // New component
import UpcomingDeadlines from '../Components/UpcomingDeadlines'; // New component

// MOCK DATA: This simulates a more detailed API response
const mockDashboardData = {
  user: {
    name: 'Alex',
    overallProgress: 65,
  },
  lastStudiedCourse: {
    id: 2,
    title: 'Advanced Django',
    lastLesson: 'Chapter 5: REST APIs',
  },
  enrolledCourses: [
    { id: 1, title: 'AI for Beginners', description: 'Understand the basics of AI.', progress: 75 },
    { id: 2, title: 'Advanced Django', description: 'Master web development.', progress: 40 },
    { id: 3, title: 'React Frontend Magic', description: 'Build beautiful UIs.', progress: 90 },
    { id: 4, title: 'Data Structures', description: 'Learn fundamental algorithms.', progress: 55 },
  ],
  deadlines: [
    { id: 1, course: 'Advanced Django', title: 'Assignment 3', dueDate: '2025-09-05' },
    { id: 2, course: 'React Frontend Magic', title: 'Final Project', dueDate: '2025-09-12' },
  ],
};

function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    // Simulate fetching all dashboard data from an API
    setDashboardData(mockDashboardData);
  }, []);

  // Render a loading state while data is being "fetched"
  if (!dashboardData) {
    return <div>Loading...</div>;
  }

  const { user, lastStudiedCourse, enrolledCourses, deadlines } = dashboardData;

  return (
    <>
      <NavBar />
      <div className="bg-light">
        <Container className="py-5">
          <h1 className="mb-4">Welcome back, {user.name}!</h1>
          <Row>
            {/* Main Content Column */}
            <Col md={8}>
              {/* Continue Learning Section */}
              <Card className="mb-4 shadow-sm">
                <Card.Body>
                  <Card.Title>Continue Learning</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">{lastStudiedCourse.title}</Card.Subtitle>
                  <Card.Text>You left off on: <strong>{lastStudiedCourse.lastLesson}</strong></Card.Text>
                  <Button variant="primary" as={Link} to={`/course/${lastStudiedCourse.id}`}>
                    Jump Back In
                  </Button>
                </Card.Body>
              </Card>

              {/* My Courses Section */}
              <h4>My Courses</h4>
              <Row>
                {enrolledCourses.map((course) => (
                  <Col md={6} key={course.id} className="mb-4">
                    <Card>
                      <Card.Body>
                        <Card.Title>{course.title}</Card.Title>
                        <Card.Text>{course.description}</Card.Text>
                        <ProgressBar now={course.progress} label={`${course.progress}%`} className="mb-3" />
                        <Button variant="outline-primary" as={Link} to={`/course/${course.id}`}>
                          Go to Course
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Col>

            {/* Right Sidebar Column */}
            <Col md={4}>
              <OverallProgress progress={user.overallProgress} />
              <UpcomingDeadlines deadlines={deadlines} />
            </Col>
          </Row>
        </Container>
      </div>
      <Footer />
    </>
  );
}

export default DashboardPage;