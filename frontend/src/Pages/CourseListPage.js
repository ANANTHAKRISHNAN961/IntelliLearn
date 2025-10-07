import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { courseService } from '../services/courseService';

const CourseListPage = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    difficulty: '',
  });

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const data = await courseService.getCourses(filters);
      setCourses(data.results || data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const fetchCategories = async () => {
    try {
      const data = await courseService.getCategories();
      setCategories(data.results || data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <Container className="py-5">
      <Row className="mb-4">
        <Col>
          <h1 className="text-center mb-4">Explore Courses</h1>
          <p className="text-center text-muted mb-4">
            Discover personalized learning paths powered by AI
          </p>
        </Col>
      </Row>

      {/* Filters */}
      <Row className="mb-4">
        <Col md={4}>
          <Form.Group>
            <Form.Label>Search Courses</Form.Label>
            <Form.Control
              type="text"
              placeholder="Search by title or description..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Category</Form.Label>
            <Form.Select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Difficulty Level</Form.Label>
            <Form.Select
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {/* Course Grid */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading courses...</p>
        </div>
      ) : (
        <Row>
          {courses.length === 0 ? (
            <Col>
              <div className="text-center py-5">
                <h4>No courses found</h4>
                <p className="text-muted">Try adjusting your filters</p>
              </div>
            </Col>
          ) : (
            courses.map(course => (
              <Col key={course.id} md={6} lg={4} className="mb-4">
                <Card className="h-100 shadow-sm hover-shadow">
                  {course.thumbnail && (
                    <Card.Img 
                      variant="top" 
                      src={course.thumbnail} 
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <div className="mb-2">
                      <Badge bg={getDifficultyColor(course.difficulty_level)} className="me-2">
                        {course.difficulty_level}
                      </Badge>
                      <Badge bg="secondary">{course.category_name}</Badge>
                    </div>
                    <Card.Title>{course.title}</Card.Title>
                    <Card.Text className="text-muted small flex-grow-1">
                      {course.description.length > 100 
                        ? `${course.description.substring(0, 100)}...`
                        : course.description
                      }
                    </Card.Text>
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">
                          <i className="fas fa-user me-1"></i>
                          {course.instructor_name}
                        </small>
                        <small className="text-muted">
                          <i className="fas fa-clock me-1"></i>
                          {course.estimated_duration}h
                        </small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center">
                          <i className="fas fa-star text-warning me-1"></i>
                          <span>{course.average_rating || 0}/5</span>
                        </div>
                        <small className="text-muted">
                          {course.total_enrollments} students
                        </small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0 text-primary">
                          {course.price === 0 ? 'Free' : `$${course.price}`}
                        </h5>
                        <Button 
                          as={Link} 
                          to={`/courses/${course.id}`}
                          variant="primary"
                          size="sm"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>
      )}
    </Container>
  );
};

export default CourseListPage;