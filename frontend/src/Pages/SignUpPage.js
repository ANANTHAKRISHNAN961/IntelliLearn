import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function SignUpPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    user_type: 'student'
  });
  const [showError, setShowError] = useState(false);
  const navigate = useNavigate();
  const { register, loading, error, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setShowError(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.password_confirm) {
      setShowError('Passwords do not match');
      return;
    }

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (error) {
      setShowError(true);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center py-5">
      <Card style={{ width: '500px' }}>
        <Card.Body>
          <div className="text-center mb-4">
            <h2>Join IntelliLearn</h2>
            <p className="text-muted">Start your personalized learning journey today</p>
          </div>

          {(showError || error) && (
            <Alert variant="danger" className="mb-3">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {typeof showError === 'string' ? showError : error || 'Registration failed. Please try again.'}
            </Alert>
          )}

          <Form onSubmit={handleSignUp}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="first_name">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="first_name"
                    placeholder="First name" 
                    value={formData.first_name} 
                    onChange={handleChange} 
                    required 
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="last_name">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="last_name"
                    placeholder="Last name" 
                    value={formData.last_name} 
                    onChange={handleChange} 
                    required 
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Username</Form.Label>
              <Form.Control 
                type="text" 
                name="username"
                placeholder="Choose a username" 
                value={formData.username} 
                onChange={handleChange} 
                required 
                disabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Email Address</Form.Label>
              <Form.Control 
                type="email" 
                name="email"
                placeholder="Enter your email" 
                value={formData.email} 
                onChange={handleChange} 
                required 
                disabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="user_type">
              <Form.Label>I am a</Form.Label>
              <Form.Select 
                name="user_type"
                value={formData.user_type} 
                onChange={handleChange}
                disabled={loading}
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </Form.Select>
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <Form.Control 
                    type="password" 
                    name="password"
                    placeholder="Create a password" 
                    value={formData.password} 
                    onChange={handleChange} 
                    required 
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="password_confirm">
                  <Form.Label>Confirm Password</Form.Label>
                  <Form.Control 
                    type="password" 
                    name="password_confirm"
                    placeholder="Confirm your password" 
                    value={formData.password_confirm} 
                    onChange={handleChange} 
                    required 
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Button 
              variant="primary" 
              type="submit" 
              className="w-100 mb-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Creating Account...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus me-2"></i>
                  Create Account
                </>
              )}
            </Button>
          </Form>

          <div className="text-center">
            <p className="text-muted mb-2">Already have an account?</p>
            <Button variant="outline-primary" as={Link} to="/signin" className="w-100">
              <i className="fas fa-sign-in-alt me-2"></i>
              Sign In
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default SignUpPage;