import React from 'react';
import { Container, Row, Col, Card, Image } from 'react-bootstrap';
import NavBar from '../Components/NavBar';
import Footer from '../Components/Footer';

// Placeholder images - replace with your actual team member photos
const teamMember1 = '/images/raja.jpg';
const teamMember2 = '/images/hari.jpg';
const teamMember3 = '/images/bala.jpg';

function AboutUsPage() {
  return (
    <>
      <NavBar />
      {/* Hero Section */}
      <div className="bg-primary text-white text-center py-5">
        <Container>
          <h1 className="display-4">About IntelliLearn</h1>
          <p className="lead">Revolutionizing education through personalized, AI-driven learning experiences.</p>
        </Container>
      </div>

      {/* Our Story Section */}
      <Container className="py-5">
        <Row>
          <Col md={12} className="text-center">
            <h2>Our Story</h2>
            <p className="lead text-muted">
              IntelliLearn was founded on a simple belief: one-size-fits-all education doesn't work. We saw the potential of technology to create truly personalized learning journeys. Our mission is to empower every student to learn at their own pace, master new skills, and unlock their full potential through an intelligent, adaptive, and engaging platform.
            </p>
          </Col>
        </Row>
      </Container>
      
      {/* Our Team Section */}
      <div className="bg-light py-5">
  <Container>
    <h2 className="text-center mb-5">Meet the Team</h2>
    <Row className="justify-content-center">
      <Col md={4} className="text-center mb-4">
        {/* Wrapper div to create a perfect circle */}
        <div
          style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            overflow: 'hidden',
            margin: '0 auto 1rem auto',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Image
            src={teamMember1}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <h4>Raja</h4>
        <p className="text-muted">Co-Founder & CEO</p>
        <p>A lifelong educator passionate about leveraging technology to improve learning outcomes.</p>
      </Col>

      <Col md={4} className="text-center mb-4">
        {/* Wrapper div for the second image */}
        <div
          style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            overflow: 'hidden',
            margin: '0 auto 1rem auto',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Image
            src={teamMember2}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <h4>Hari Prasana</h4>
        <p className="text-muted">Co-Founder & CTO</p>
        <p>The visionary architect behind our AI engine and platform infrastructure.</p>
      </Col>

      <Col md={4} className="text-center mb-4">
        {/* Wrapper div for the third image */}
        <div
          style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            overflow: 'hidden',
            margin: '0 auto 1rem auto',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Image
            src={teamMember3}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <h4>Bala Jothi Adithya</h4>
        <p className="text-muted">Head of Learning Design</p>
        <p>An expert in pedagogy who ensures our content is effective and engaging.</p>
      </Col>
    </Row>
  </Container>
</div>
      
      {/* Our Values Section */}
      <Container className="py-5">
          <h2 className="text-center mb-5">Our Core Values</h2>
          <Row className="text-center">
            <Col md={4}>
              <Card className="border-0">
                <Card.Body>
                  <Card.Title>🎓 Personalization</Card.Title>
                  <Card.Text>We believe every learner is unique. Our platform adapts to individual needs and learning styles.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="border-0">
                <Card.Body>
                  <Card.Title>💡 Innovation</Card.Title>
                  <Card.Text>We are constantly exploring new technologies to make learning more effective and accessible.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="border-0">
                <Card.Body>
                  <Card.Title>🤝 Accessibility</Card.Title>
                  <Card.Text>We are committed to providing high-quality education to everyone, everywhere.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      <Footer />
    </>
  );
}

export default AboutUsPage;