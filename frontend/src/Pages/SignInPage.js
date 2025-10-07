import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function SignInPage() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showError, setShowError] = useState(false);
  const navigate = useNavigate();
  const { login, loading, error, isAuthenticated } = useAuth();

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

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      await login(formData);
      navigate('/dashboard');
    } catch (error) {
      setShowError(true);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '400px' }}>
        <Card.Body>
          <div className="text-center mb-4">
            <h2>Welcome Back!</h2>
            <p className="text-muted">Sign in to continue your learning journey</p>
          </div>

          {(showError || error) && (
            <Alert variant="danger" className="mb-3">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error || 'Invalid username or password. Please try again.'}
            </Alert>
          )}

          <Form onSubmit={handleSignIn}>
            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Username</Form.Label>
              <Form.Control 
                type="text" 
                name="username"
                placeholder="Enter your username" 
                value={formData.username} 
                onChange={handleChange} 
                required 
                disabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Password</Form.Label>
              <Form.Control 
                type="password" 
                name="password"
                placeholder="Enter your password" 
                value={formData.password} 
                onChange={handleChange} 
                required 
                disabled={loading}
              />
            </Form.Group>

            <Button 
              variant="primary" 
              type="submit" 
              className="w-100 mb-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Signing In...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt me-2"></i>
                  Sign In
                </>
              )}
            </Button>
          </Form>

          <div className="text-center">
            <p className="text-muted mb-2">Don't have an account?</p>
            <Button variant="outline-primary" as={Link} to="/signup" className="w-100">
              <i className="fas fa-user-plus me-2"></i>
              Create Account
            </Button>
          </div>

          <hr />

          <div className="text-center">
            <small className="text-muted">
              Demo accounts:<br />
              <strong>student1</strong> / <strong>instructor1</strong> (password: student123 / instructor123)
            </small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default SignInPage;