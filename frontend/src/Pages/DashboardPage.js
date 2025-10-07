import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, ProgressBar, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService } from '../services/courseService';
import { mlService } from '../services/mlService';
import OverallProgress from '../Components/OverallProgress';

function DashboardPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [enrollmentsData, recommendationsData, analyticsData] = await Promise.all([
        courseService.getMyEnrollments(),
        mlService.getRecommendations().catch(() => ({ results: [] })),
        mlService.getAnalytics().catch(() => null),
      ]);
      
      setEnrollments(enrollmentsData.results || enrollmentsData);
      setRecommendations(recommendationsData.results || recommendationsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = async () => {
    try {
      const data = await mlService.generateRecommendations();
      setRecommendations(data.recommendations || []);
    } catch (error) {
      console.error('Error generating recommendations:', error);
    }
  };

  const handleRecommendationClick = async (recommendation) => {
    try {
      await mlService.markRecommendationClicked(recommendation.id);
      if (recommendation.course) {
        // Navigate to course detail page
        window.location.href = `/courses/${recommendation.course.id}`;
      }
    } catch (error) {
      console.error('Error marking recommendation as clicked:', error);
    }
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading your dashboard...</p>
        </div>
      </Container>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      <Container className="py-4">
        <Row>
          <Col>
            <h1 className="mb-1">Welcome back, {user?.first_name || user?.username}! 👋</h1>
            <p className="text-muted mb-4">Continue your personalized learning journey</p>
          </Col>
        </Row>

        <Row>
          {/* Main Content */}
          <Col lg={8}>
            {/* AI Recommendations */}
            <Card className="mb-4 border-0 shadow-sm">
              <Card.Header className="bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <i className="fas fa-robot me-2"></i>
                    AI-Powered Recommendations
                  </div>
                  <Button 
                    variant="light" 
                    size="sm" 
                    onClick={generateRecommendations}
                  >
                    <i className="fas fa-sync-alt me-1"></i>
                    Refresh
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {recommendations.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-lightbulb fa-2x text-muted mb-3"></i>
                    <p className="text-muted">No recommendations available yet.</p>
                    <Button variant="primary" onClick={generateRecommendations}>
                      Generate Recommendations
                    </Button>
                  </div>
                ) : (
                  <Row>
                    {recommendations.slice(0, 3).map((rec) => (
                      <Col md={4} key={rec.id} className="mb-3">
                        <Card 
                          className="h-100 border-0 shadow-sm recommendation-card"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleRecommendationClick(rec)}
                        >
                          <Card.Body>
                            <Badge 
                              bg={rec.recommendation_type === 'course' ? 'primary' : 'warning'}
                              className="mb-2"
                            >
                              {rec.recommendation_type === 'course' ? 'Course' : 'Skill Gap'}
                            </Badge>
                            <Card.Title className="h6">{rec.title}</Card.Title>
                            <Card.Text className="small text-muted">
                              {rec.description}
                            </Card.Text>
                            <div className="d-flex justify-content-between align-items-center">
                              <small className="text-muted">
                                Confidence: {Math.round(rec.confidence_score * 100)}%
                              </small>
                              <i className="fas fa-arrow-right text-primary"></i>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </Card.Body>
            </Card>

            {/* My Courses */}
            <Card className="mb-4 border-0 shadow-sm">
              <Card.Header className="bg-white">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <i className="fas fa-book-open text-primary me-2"></i>
                    My Courses
                  </h5>
                  <Button variant="outline-primary" size="sm" as={Link} to="/courses">
                    Browse More
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {enrollments.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-graduation-cap fa-2x text-muted mb-3"></i>
                    <p className="text-muted">You haven't enrolled in any courses yet.</p>
                    <Button variant="primary" as={Link} to="/courses">
                      Explore Courses
                    </Button>
                  </div>
                ) : (
                  <Row>
                    {enrollments.map((enrollment) => (
                      <Col md={6} key={enrollment.id} className="mb-3">
                        <Card className="border-0 bg-light h-100">
                          <Card.Body>
                            <Card.Title className="h6">
                              {enrollment.course.title}
                            </Card.Title>
                            <Card.Text className="text-muted small">
                              {enrollment.course.description?.substring(0, 80)}...
                            </Card.Text>
                            <div className="mb-2">
                              <div className="d-flex justify-content-between mb-1">
                                <small>Progress</small>
                                <small>{Math.round(enrollment.progress_percentage)}%</small>
                              </div>
                              <ProgressBar 
                                now={enrollment.progress_percentage} 
                                variant={enrollment.progress_percentage > 75 ? 'success' : 'primary'}
                                style={{ height: '6px' }}
                              />
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                              <small className="text-muted">
                                Enrolled {new Date(enrollment.enrolled_at).toLocaleDateString()}
                              </small>
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                as={Link}
                                to={`/courses/${enrollment.course.id}`}
                              >
                                Continue
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Sidebar */}
          <Col lg={4}>
            {/* Overall Progress */}
            <OverallProgress 
              progress={analytics?.total_study_time_minutes || 0} 
              enrollments={enrollments.length}
              completedCourses={enrollments.filter(e => e.progress_percentage >= 100).length}
            />
            
            {/* Learning Analytics */}
            {analytics && (
              <Card className="mb-4 border-0 shadow-sm">
                <Card.Header className="bg-white">
                  <h6 className="mb-0">
                    <i className="fas fa-chart-line text-success me-2"></i>
                    Learning Analytics
                  </h6>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Study Time (30 days)</span>
                    <strong>{Math.round(analytics.total_study_time_minutes / 60)}h</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Avg. Session</span>
                    <strong>{Math.round(analytics.average_session_duration)}min</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Activities</span>
                    <strong>{analytics.total_activities}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Sessions</span>
                    <strong>{analytics.study_sessions_count}</strong>
                  </div>
                </Card.Body>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white">
                <h6 className="mb-0">
                  <i className="fas fa-bolt text-warning me-2"></i>
                  Quick Actions
                </h6>
              </Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button variant="outline-primary" as={Link} to="/courses">
                    <i className="fas fa-search me-2"></i>
                    Browse Courses
                  </Button>
                  <Button variant="outline-success" onClick={generateRecommendations}>
                    <i className="fas fa-magic me-2"></i>
                    Get Recommendations
                  </Button>
                  <Button variant="outline-info" as={Link} to="/profile">
                    <i className="fas fa-user-cog me-2"></i>
                    Update Profile
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default DashboardPage;