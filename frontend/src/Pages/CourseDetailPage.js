import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs, Accordion, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import { useAuth } from '../contexts/AuthContext';

const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  const fetchCourseDetails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await courseService.getCourse(id);
      setCourse(data);
      setEnrolled(data.user_enrolled);
    } catch (error) {
      console.error('Error fetching course details:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourseDetails();
  }, [fetchCourseDetails]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }

    try {
      setEnrolling(true);
      await courseService.enrollCourse(id);
      setEnrolled(true);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error enrolling in course:', error);
    } finally {
      setEnrolling(false);
    }
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container className="py-5">
        <Alert variant="danger">Course not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col lg={8}>
          {/* Course Header */}
          <div className="mb-4">
            <div className="mb-3">
              <Badge bg={getDifficultyColor(course.difficulty_level)} className="me-2">
                {course.difficulty_level}
              </Badge>
              <Badge bg="secondary">{course.category?.name}</Badge>
            </div>
            <h1 className="mb-3">{course.title}</h1>
            <p className="lead text-muted">{course.description}</p>
            
            <div className="d-flex flex-wrap gap-4 mb-4">
              <div className="d-flex align-items-center">
                <i className="fas fa-user text-primary me-2"></i>
                <span>{course.instructor_name}</span>
              </div>
              <div className="d-flex align-items-center">
                <i className="fas fa-clock text-primary me-2"></i>
                <span>{course.estimated_duration} hours</span>
              </div>
              <div className="d-flex align-items-center">
                <i className="fas fa-star text-warning me-2"></i>
                <span>{course.average_rating || 0}/5 ({course.total_enrollments} students)</span>
              </div>
              <div className="d-flex align-items-center">
                <i className="fas fa-calendar text-primary me-2"></i>
                <span>Updated {new Date(course.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Course Content Tabs */}
          <Tabs defaultActiveKey="overview" className="mb-4">
            <Tab eventKey="overview" title="Overview">
              <div className="mb-4">
                <h4>What you'll learn</h4>
                <ul className="list-unstyled">
                  {course.learning_objectives?.map((objective, index) => (
                    <li key={index} className="mb-2">
                      <i className="fas fa-check text-success me-2"></i>
                      {objective}
                    </li>
                  ))}
                </ul>
              </div>

              {course.prerequisites && (
                <div className="mb-4">
                  <h4>Prerequisites</h4>
                  <p>{course.prerequisites}</p>
                </div>
              )}

              {course.tags?.length > 0 && (
                <div className="mb-4">
                  <h4>Tags</h4>
                  <div className="d-flex flex-wrap gap-2">
                    {course.tags.map((tag, index) => (
                      <Badge key={index} bg="light" text="dark">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </Tab>

            <Tab eventKey="curriculum" title="Curriculum">
              <Accordion>
                {course.modules?.map((module, moduleIndex) => (
                  <Accordion.Item eventKey={moduleIndex.toString()} key={module.id}>
                    <Accordion.Header>
                      <div>
                        <strong>{module.title}</strong>
                        <div className="text-muted small">
                          {module.lessons?.length || 0} lessons
                        </div>
                      </div>
                    </Accordion.Header>
                    <Accordion.Body>
                      <p className="text-muted mb-3">{module.description}</p>
                      {module.lessons?.map((lesson, lessonIndex) => (
                        <div key={lesson.id} className="d-flex align-items-center mb-2 p-2 border-start border-primary border-3">
                          <div className="me-3">
                            <i className={`fas ${
                              lesson.lesson_type === 'video' ? 'fa-play-circle' :
                              lesson.lesson_type === 'text' ? 'fa-file-alt' :
                              lesson.lesson_type === 'interactive' ? 'fa-laptop' :
                              'fa-tasks'
                            } text-primary`}></i>
                          </div>
                          <div className="flex-grow-1">
                            <div>{lesson.title}</div>
                            <small className="text-muted">
                              {lesson.duration_minutes} minutes
                              {lesson.is_preview && <Badge bg="info" className="ms-2">Preview</Badge>}
                              {lesson.has_quiz && <Badge bg="warning" className="ms-2">Quiz</Badge>}
                            </small>
                          </div>
                        </div>
                      ))}
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Tab>

            <Tab eventKey="reviews" title="Reviews">
              <div className="text-center text-muted py-4">
                <i className="fas fa-star fa-2x mb-3"></i>
                <p>Course reviews will be displayed here</p>
              </div>
            </Tab>
          </Tabs>
        </Col>

        <Col lg={4}>
          {/* Enrollment Card */}
          <Card className="sticky-top" style={{ top: '100px' }}>
            {course.thumbnail && (
              <Card.Img 
                variant="top" 
                src={course.thumbnail}
                style={{ height: '200px', objectFit: 'cover' }}
              />
            )}
            <Card.Body>
              <div className="text-center mb-4">
                <h3 className="text-primary mb-0">
                  {course.price === 0 ? 'Free' : `$${course.price}`}
                </h3>
              </div>

              {enrolled ? (
                <Alert variant="success" className="text-center">
                  <i className="fas fa-check-circle me-2"></i>
                  You are enrolled in this course
                </Alert>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-100 mb-3"
                  onClick={handleEnroll}
                  disabled={enrolling}
                >
                  {enrolling ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      Enrolling...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-play me-2"></i>
                      Enroll Now
                    </>
                  )}
                </Button>
              )}

              <div className="text-center">
                <small className="text-muted">
                  {course.total_enrollments} students enrolled
                </small>
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-2">
                <span><i className="fas fa-clock me-2"></i>Duration:</span>
                <span>{course.estimated_duration} hours</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span><i className="fas fa-signal me-2"></i>Level:</span>
                <span className="text-capitalize">{course.difficulty_level}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span><i className="fas fa-certificate me-2"></i>Certificate:</span>
                <span>Yes</span>
              </div>
              <div className="d-flex justify-content-between">
                <span><i className="fas fa-mobile-alt me-2"></i>Access:</span>
                <span>Lifetime</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CourseDetailPage;