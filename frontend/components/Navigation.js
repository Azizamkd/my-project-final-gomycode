import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';

const Navigation = ({ user, onLogout }) => {
  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="shadow-sm">
      <Container fluid>
        <Navbar.Brand href="/" className="fw-bold">
          🏥 ParaMedical App
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/">
              <Nav.Link>📊 Dashboard</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/patients">
              <Nav.Link>👥 Patients</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/rendezvous">
              <Nav.Link>📅 Rendez-vous</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/medecins">
              <Nav.Link>🩺 Médecins</Nav.Link>
            </LinkContainer>
          </Nav>
          <Nav>
            <NavDropdown 
              title={
                <span className="user-info">
                  👤 {user.prenom} {user.nom}
                </span>
              } 
              id="user-dropdown"
              align="end"
            >
              <NavDropdown.ItemText className="small text-muted">
                {user.email}
              </NavDropdown.ItemText>
              <NavDropdown.ItemText className="small text-muted">
                Rôle: {user.role}
              </NavDropdown.ItemText>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={onLogout}>
                🚪 Déconnexion
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;