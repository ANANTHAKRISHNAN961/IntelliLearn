import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card } from 'react-bootstrap';
import NavBar from '../Components/NavBar';
import Footer from '../Components/Footer';

function ContactUsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Add logic to send form data to a backend or email service
    alert('Thank you for your message! We will get back to you shortly.');
    // Clear form
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <>
      <NavBar />
      <div className="bg-light py-5">
        <Container>
          <div className="text-center mb-5">
            <h1>Get in Touch</h1>
            <p className="lead text-muted">We'd love to hear from you. Please fill out the form below or reach out to us through other channels.</p>
          </div>
          <Row className="justify-content-center">
            <Col md={8}>
              <Card className="p-4 shadow-sm">
                <Row>
                  {/* Contact Form */}
                  <Col md={6}>
                    <h4>Send us a Message</h4>
                    <Form onSubmit={handleSubmit}>
                      <Form.Group className="mb-3" controlId="formGroupName">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control type="text" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} required />
                      </Form.Group>
                      <Form.Group className="mb-3" controlId="formGroupEmail">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required />
                      </Form.Group>
                      <Form.Group className="mb-3" controlId="formGroupSubject">
                        <Form.Label>Subject</Form.Label>
                        <Form.Control type="text" placeholder="Message subject" value={subject} onChange={e => setSubject(e.target.value)} required />
                      </Form.Group>
                      <Form.Group className="mb-3" controlId="formGroupMessage">
                        <Form.Label>Message</Form.Label>
                        <Form.Control as="textarea" rows={4} placeholder="Your message" value={message} onChange={e => setMessage(e.target.value)} required />
                      </Form.Group>
                      <Button variant="primary" type="submit">Submit</Button>
                    </Form>
                  </Col>

                  {/* Contact Details */}
                  <Col md={6} className="mt-4 mt-md-0">
                    <h4>Contact Information</h4>
                    <p>
                      <strong>Address:</strong><br />
                      123 Innovation Drive,<br />
                      Tech Park, Bangalore, 560100,<br />
                      India
                    </p>
                    <p><strong>Email:</strong> <a href="mailto:support@intellilearn.com">support@intellilearn.com</a></p>
                    <p><strong>Phone:</strong> <a href="tel:+911234567890">+91 12345 67890</a></p>
                    <hr />
                    {/* Google Maps Embed */}
                    <div className="map-responsive">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15555.25363155711!2d77.65483294967384!3d12.91979313271734!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae13d420658e43%3A0x9d548b72a08342af!2sIntel%20Technology%20India%20Pvt%20Ltd!5e0!3m2!1sen!2sin!4v1661864114775!5m2!1sen!2sin"
                        width="100%"
                        height="200"
                        style={{ border: 0 }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Office Location"
                      ></iframe>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <Footer />
    </>
  );
}

export default ContactUsPage;