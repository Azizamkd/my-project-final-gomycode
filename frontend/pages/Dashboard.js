import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import { patientService, rendezVousService } from '../services/api';
import { format, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalRendezVous: 0,
    rdvAujourdhui: 0,
    rdvProchains: 0
  });
  const [rdvAujourdhui, setRdvAujourdhui] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [patientsRes, rdvRes, rdvTodayRes] = await Promise.all([
        patientService.getAll({ limit: 1 }),
        rendezVousService.getAll(),
        rendezVousService.getToday()
      ]);

      const totalPatients = patientsRes.data.pagination?.total || 0;
      const tousRendezVous = rdvRes.data;
      const rendezVousAujourdhui = rdvTodayRes.data;

      // Calcul des statistiques
      const aujourdhui = new Date();
      const prochainsRdv = tousRendezVous.filter(rdv => 
        new Date(rdv.date) > aujourdhui && 
        rdv.statut !== 'Annulé'
      ).length;

      setStats({
        totalPatients,
        totalRendezVous: tousRendezVous.length,
        rdvAujourdhui: rendezVousAujourdhui.length,
        rdvProchains: prochainsRdv
      });

      setRdvAujourdhui(rendezVousAujourdhui);
    } catch (err) {
      console.error('Erreur dashboard:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const getStatutBadge = (statut) => {
    const variants = {
      'Planifié': 'warning',
      'Confirmé': 'success',
      'Annulé': 'danger',
      'Terminé': 'secondary',
      'Absent': 'warning'
    };
    return <Badge bg={variants[statut]} className="status-badge">{statut}</Badge>;
  };

  const getHeureRendezVous = (date) => {
    return format(new Date(date), 'HH:mm');
  };

  if (loading) {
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
          <h1 className="h2">Tableau de Bord ParaMedical</h1>
          <p className="text-muted">Vue d'ensemble de votre activité médicale</p>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <Alert variant="danger">{error}</Alert>
          </Col>
        </Row>
      )}

      {/* Cartes de statistiques */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-primary mb-2" style={{ fontSize: '2rem' }}>👥</div>
              <Card.Title className="h3">{stats.totalPatients}</Card.Title>
              <Card.Text className="text-muted">Patients Totaux</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-success mb-2" style={{ fontSize: '2rem' }}>📅</div>
              <Card.Title className="h3">{stats.totalRendezVous}</Card.Title>
              <Card.Text className="text-muted">Rendez-vous Totaux</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-warning mb-2" style={{ fontSize: '2rem' }}>📌</div>
              <Card.Title className="h3">{stats.rdvAujourdhui}</Card.Title>
              <Card.Text className="text-muted">RDV Aujourd'hui</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <div className="text-info mb-2" style={{ fontSize: '2rem' }}>⏩</div>
              <Card.Title className="h3">{stats.rdvProchains}</Card.Title>
              <Card.Text className="text-muted">RDV à Venir</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Rendez-vous du jour */}
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header>
              <h5 className="mb-0">📅 Rendez-vous d'Aujourd'hui</h5>
            </Card.Header>
            <Card.Body>
              {rdvAujourdhui.length === 0 ? (
                <p className="text-muted text-center py-3">
                  Aucun rendez-vous prévu pour aujourd'hui
                </p>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Heure</th>
                      <th>Patient</th>
                      <th>Médecin</th>
                      <th>Motif</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rdvAujourdhui.map((rdv) => (
                      <tr key={rdv._id}>
                        <td>
                          <strong>{getHeureRendezVous(rdv.date)}</strong>
                        </td>
                        <td>
                          {rdv.patient?.prenom} {rdv.patient?.nom}
                        </td>
                        <td>
                          Dr. {rdv.medecin?.prenom} {rdv.medecin?.nom}
                          <br />
                          <small className="text-muted">{rdv.medecin?.specialite}</small>
                        </td>
                        <td className="text-truncate" style={{ maxWidth: '200px' }}>
                          {rdv.motif}
                        </td>
                        <td>
                          {getStatutBadge(rdv.statut)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        {/* Actions rapides */}
        <Col lg={4}>
          <Card className="shadow-sm mb-4">
            <Card.Header>
              <h5 className="mb-0">🚨 Actions Rapides</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <a href="/patients" className="btn btn-outline-primary btn-sm">
                  ➕ Nouveau Patient
                </a>
                <a href="/rendezvous" className="btn btn-outline-success btn-sm">
                  📅 Nouveau Rendez-vous
                </a>
                <a href="/medecins" className="btn btn-outline-info btn-sm">
                  🩺 Gérer les Médecins
                </a>
              </div>
            </Card.Body>
          </Card>

          {/* Informations système */}
          <Card className="shadow-sm">
            <Card.Header>
              <h5 className="mb-0">⚙️ Système</h5>
            </Card.Header>
            <Card.Body>
              <div className="small">
                <p><strong>Date du jour:</strong> {format(new Date(), 'PPPP', { locale: fr })}</p>
                <p><strong>Dernier refresh:</strong> {format(new Date(), 'HH:mm:ss')}</p>
                <p><strong>Statut:</strong> <Badge bg="success">En ligne</Badge></p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;