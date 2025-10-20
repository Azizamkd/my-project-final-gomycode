import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Loading = () => {
  return (
    <Container fluid className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
      <Row>
        <Col className="text-center">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3 text-muted">Chargement de l'application para-médicale...</p>
        </Col>
      </Row>
    </Container>
  );
};

export default Loading;