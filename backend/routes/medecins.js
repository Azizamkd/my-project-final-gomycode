const express = require('express');
const Medecin = require('../models/Medecin');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @desc    Récupérer tous les médecins
// @route   GET /api/medecins
// @access  Privé
router.get('/', auth, async (req, res) => {
  try {
    const medecins = await Medecin.find().sort({ nom: 1, prenom: 1 });
    res.json(medecins);
  } catch (error) {
    console.error('Erreur récupération médecins:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Créer un nouveau médecin
// @route   POST /api/medecins
// @access  Privé
router.post('/', auth, async (req, res) => {
  try {
    const medecin = new Medecin(req.body);
    const nouveauMedecin = await medecin.save();
    res.status(201).json(nouveauMedecin);
  } catch (error) {
    console.error('Erreur création médecin:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Un médecin avec cet email ou numéro RPPS existe déjà' 
      });
    }
    
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;