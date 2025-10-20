import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';

const PatientForm = ({ patient, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    dateNaissance: '',
    sexe: 'M',
    telephone: '',
    email: '',
    adresse: {
      rue: '',
      ville: '',
      codePostal: ''
    },
    numeroSecuriteSociale: '',
    antecedentsMedicaux: [],
    allergies: [],
    groupeSanguin: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (patient) {
      const dateNaissance = patient.dateNaissance 
        ? new Date(patient.dateNaissance).toISOString().split('T')[0]
        : '';
      
      setFormData({
        ...patient,
        dateNaissance
      });
    }
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('adresse.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        adresse: {
          ...prev.adresse,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Nom *</Form.Label>
            <Form.Control
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              required
              placeholder="Entrez le nom"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Prénom *</Form.Label>
            <Form.Control
              type="text"
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              required
              placeholder="Entrez le prénom"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Date de Naissance *</Form.Label>
            <Form.Control
              type="date"
              name="dateNaissance"
              value={formData.dateNaissance}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Sexe *</Form.Label>
            <Form.Select
              name="sexe"
              value={formData.sexe}
              onChange={handleChange}
              required
            >
              <option value="M">Homme</option>
              <option value="F">Femme</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="email@exemple.com"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Téléphone *</Form.Label>
            <Form.Control
              type="tel"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              required
              placeholder="0123456789"
              pattern="[0-9]{10}"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Numéro de Sécurité Sociale</Form.Label>
            <Form.Control
              type="text"
              name="numeroSecuriteSociale"
              value={formData.numeroSecuriteSociale}
              onChange={handleChange}
              placeholder="1 85 08 75 115 035 34"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Groupe Sanguin</Form.Label>
            <Form.Select
              name="groupeSanguin"
              value={formData.groupeSanguin}
              onChange={handleChange}
            >
              <option value="">Non spécifié</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <h6 className="mt-4 mb-3 border-bottom pb-2">Adresse</h6>
      <Row>
        <Col md={8}>
          <Form.Group className="mb-3">
            <Form.Label>Rue *</Form.Label>
            <Form.Control
              type="text"
              name="adresse.rue"
              value={formData.adresse.rue}
              onChange={handleChange}
              required
              placeholder="Numéro et nom de rue"
            />
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>Code Postal *</Form.Label>
            <Form.Control
              type="text"
              name="adresse.codePostal"
              value={formData.adresse.codePostal}
              onChange={handleChange}
              required
              placeholder="75000"
              pattern="[0-9]{5}"
            />
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label>Ville *</Form.Label>
        <Form.Control
          type="text"
          name="adresse.ville"
          value={formData.adresse.ville}
          onChange={handleChange}
          required
          placeholder="Paris"
        />
      </Form.Group>

      <div className="d-flex justify-content-end gap-2 mt-4">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Annuler
        </Button>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Enregistrement...' : (patient ? 'Modifier' : 'Créer')}
        </Button>
      </div>
    </Form>
  );
};

export default PatientForm;