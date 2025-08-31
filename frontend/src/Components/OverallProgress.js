import React from 'react';
import { Card } from 'react-bootstrap';

function OverallProgress({ progress }) {
  return (
    <Card className="mb-4 text-center shadow-sm">
      <Card.Body>
        <Card.Title>Overall Progress</Card.Title>
        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{progress}%</div>
        <p className="text-muted">Keep up the great work!</p>
      </Card.Body>
    </Card>
  );
}

export default OverallProgress;