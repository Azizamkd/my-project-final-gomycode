const express = require('express');
const Patient = require('../models/Patient');
const { auth, medecinOrAdmin } = require('../middleware/auth');

const router = express.Router();

// @desc    Récupérer tous les patients
// @route   GET /api/patients
// @access  Privé
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    let query = {};
    
    if (search) {
      query = {
        $or: [
          { nom: { $regex: search, $options: 'i' } },
          { prenom: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const patients = await Patient.find(query)
      .sort({ nom: 1, prenom: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Patient.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.json({
      patients,
      pagination: {
        current: page,
        pages: totalPages,
        total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Erreur récupération patients:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Récupérer un patient par ID
// @route   GET /api/patients/:id
// @access  Privé
router.get('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient non trouvé' });
    }

    res.json(patient);
  } catch (error) {
    console.error('Erreur récupération patient:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Patient non trouvé' });
    }
    
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Créer un nouveau patient
// @route   POST /api/patients
// @access  Privé
router.post('/', auth, async (req, res) => {
  try {
    const patient = new Patient(req.body);
    const nouveauPatient = await patient.save();
    
    res.status(201).json(nouveauPatient);
  } catch (error) {
    console.error('Erreur création patient:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Un patient avec cet email ou numéro de sécurité sociale existe déjà' 
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Données invalides', 
        errors 
      });
    }
    
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Mettre à jour un patient
// @route   PUT /api/patients/:id
// @access  Privé
router.put('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient non trouvé' });
    }

    res.json(patient);
  } catch (error) {
    console.error('Erreur mise à jour patient:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Données invalides', 
        errors 
      });
    }
    
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Supprimer un patient
// @route   DELETE /api/patients/:id
// @access  Privé/Admin
router.delete('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient non trouvé' });
    }

    res.json({ message: 'Patient supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression patient:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Rechercher des patients
// @route   GET /api/patients/search/:term
// @access  Privé
router.get('/search/:term', auth, async (req, res) => {
  try {
    const term = req.params.term;
    
    const patients = await Patient.find({
      $or: [
        { nom: { $regex: term, $options: 'i' } },
        { prenom: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { telephone: { $regex: term, $options: 'i' } }
      ]
    }).limit(10);

    res.json(patients);
  } catch (error) {
    console.error('Erreur recherche patients:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;