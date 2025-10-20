import React, { useState, useEffect } from 'react';
import {
  Container, Row, Col, Card, Table, Button,
  Modal, Form, Alert, Badge, InputGroup,
  Pagination
} from 'react-bootstrap';
import { patientService } from '../services/api';
import PatientForm from '../components/PatientForm';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadPatients();
  }, [currentPage, searchTerm]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const response = await patientService.getAll({
        page: currentPage,
        limit: 10,
        search: searchTerm
      });
      setPatients(response.data.patients);
      setPagination(response.data.pagination);
      setError('');
    } catch (err) {
      console.error('Erreur chargement patients:', err);
      setError('Erreur lors du chargement des patients');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePatient = () => {
    setSelectedPatient(null);
    setShowModal(true);
  };

  const handleEditPatient = (patient) => {
    setSelectedPatient(patient);
    setShowModal(true);
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) {
      try {
        await patientService.delete(id);
        await loadPatients();
      } catch (err) {
        setError('Erreur lors de la suppression du patient');
      }
    }
  };

  const handleSubmitPatient = async (patientData) => {
    try {
      if (selectedPatient) {
        await patientService.update(selectedPatient._id, patientData);
      } else {
        await patientService.create(patientData);
      }
      setShowModal(false);
      await loadPatients();
    } catch (err) {
      throw err;
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const calculerAge = (dateNaissance) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const renderPagination = () => {
    if (!pagination.pages || pagination.pages <= 1) return null;

    let items = [];
    for (let number = 1; number <= pagination.pages; number++) {
      items.push(
        <Pagination.Item
          key={number}
          active={number === currentPage}
          onClick={() => handlePageChange(number)}
        >
          {number}
        </Pagination.Item>
      );
    }

    return (
      <div className="d-flex justify-content-center mt-4">
        <Pagination>
          <Pagination.Prev 
            disabled={!pagination.hasPrev} 
            onClick={() => handlePageChange(currentPage - 1)}
          />
          {items}
          <Pagination.Next 
            disabled={!pagination.hasNext} 
            onClick={() => handlePageChange(currentPage + 1)}
          />
        </Pagination>
      </div>
    );
  };

  if (loading && patients.length === 0) {
    return (
      <Container className="mt-4">
        <div className="loading-spinner">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-3 fade-in">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2">👥 Gestion des Patients</h1>
              <p className="text-muted">
                {pagination.total || 0} patient(s) enregistré(s)
              </p>
            </div>
            <Button variant="primary" onClick={handleCreatePatient}>
              ➕ Nouveau Patient
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Recherche */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Rechercher un patient par nom, prénom ou email..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
      </Row>

      {/* Tableau des patients */}
      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Header>
              <h5 className="mb-0">Liste des Patients</h5>
            </Card.Header>
            <Card.Body>
              {patients.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-muted">
                    {searchTerm ? 'Aucun patient trouvé' : 'Aucun patient enregistré'}
                  </p>
                  {!searchTerm && (
                    <Button variant="primary" onClick={handleCreatePatient}>
                      Créer le premier patient
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <Table responsive striped hover>
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Prénom</th>
                        <th>Âge</th>
                        <th>Email</th>
                        <th>Téléphone</th>
                        <th>Sexe</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map((patient) => (
                        <tr key={patient._id}>
                          <td>
                            <strong>{patient.nom}</strong>
                            {patient.numeroSecuriteSociale && (
                              <Badge bg="info" className="ms-1" title="N° Sécurité Sociale">
                                SS
                              </Badge>
                            )}
                          </td>
                          <td>{patient.prenom}</td>
                          <td>
                            {calculerAge(patient.dateNaissance)} ans
                          </td>
                          <td>{patient.email}</td>
                          <td>{patient.telephone}</td>
                          <td>
                            <Badge bg={patient.sexe === 'M' ? 'primary' : 'success'}>
                              {patient.sexe === 'M' ? 'Homme' : 'Femme'}
                            </Badge>
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="me-1"
                              onClick={() => handleEditPatient(patient)}
                            >
                              ✏️
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeletePatient(patient._id)}
                            >
                              🗑️
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  {renderPagination()}
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal pour créer/modifier un patient */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedPatient ? 'Modifier le Patient' : 'Nouveau Patient'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PatientForm
            patient={selectedPatient}
            onSubmit={handleSubmitPatient}
            onCancel={() => setShowModal(false)}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Patients;