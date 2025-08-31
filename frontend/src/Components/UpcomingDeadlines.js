import React from 'react';
import { Card, ListGroup } from 'react-bootstrap';

function UpcomingDeadlines({ deadlines }) {
  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title>Upcoming Deadlines</Card.Title>
        <ListGroup variant="flush">
          {deadlines.length > 0 ? (
            deadlines.map((item) => (
              <ListGroup.Item key={item.id}>
                <strong>{item.title}</strong>
                <div className="text-muted">{item.course}</div>
                <div className="text-danger">Due: {new Date(item.dueDate).toLocaleDateString()}</div>
              </ListGroup.Item>
            ))
          ) : (
            <p className="text-muted">No deadlines coming up!</p>
          )}
        </ListGroup>
      </Card.Body>
    </Card>
  );
}

export default UpcomingDeadlines;