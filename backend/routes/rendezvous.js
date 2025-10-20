const express = require('express');
const RendezVous = require('../models/RendezVous');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @desc    Récupérer tous les rendez-vous
// @route   GET /api/rendezvous
// @access  Privé
router.get('/', auth, async (req, res) => {
  try {
    const { date, medecin, statut } = req.query;
    
    let query = {};
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.date = {
        $gte: startDate,
        $lt: endDate
      };
    }
    
    if (medecin) {
      query.medecin = medecin;
    }
    
    if (statut) {
      query.statut = statut;
    }

    const rendezvous = await RendezVous.find(query)
      .populate('patient', 'nom prenom telephone email')
      .populate('medecin', 'nom prenom specialite')
      .sort({ date: 1 });

    res.json(rendezvous);
  } catch (error) {
    console.error('Erreur récupération rendez-vous:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Créer un nouveau rendez-vous
// @route   POST /api/rendezvous
// @access  Privé
router.post('/', auth, async (req, res) => {
  try {
    const rendezvousData = {
      ...req.body,
      createdBy: req.user.id
    };

    const rendezvous = new RendezVous(rendezvousData);
    const nouveauRendezVous = await rendezvous.save();

    const rdvComplet = await RendezVous.findById(nouveauRendezVous._id)
      .populate('patient', 'nom prenom telephone')
      .populate('medecin', 'nom prenom specialite');

    res.status(201).json(rdvComplet);
  } catch (error) {
    console.error('Erreur création rendez-vous:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Données invalides', 
        errors 
      });
    }
    
    res.status(500).json({ message: error.message || 'Erreur serveur' });
  }
});

// @desc    Mettre à jour un rendez-vous
// @route   PUT /api/rendezvous/:id
// @access  Privé
router.put('/:id', auth, async (req, res) => {
  try {
    const rendezvous = await RendezVous.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('patient', 'nom prenom telephone')
     .populate('medecin', 'nom prenom specialite');

    if (!rendezvous) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    res.json(rendezvous);
  } catch (error) {
    console.error('Erreur mise à jour rendez-vous:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Supprimer un rendez-vous
// @route   DELETE /api/rendezvous/:id
// @access  Privé
router.delete('/:id', auth, async (req, res) => {
  try {
    const rendezvous = await RendezVous.findByIdAndDelete(req.params.id);

    if (!rendezvous) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    res.json({ message: 'Rendez-vous supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression rendez-vous:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @desc    Récupérer les rendez-vous d'aujourd'hui
// @route   GET /api/rendezvous/today
// @access  Privé
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const rendezvous = await RendezVous.find({
      date: {
        $gte: today,
        $lt: tomorrow
      }
    })
    .populate('patient', 'nom prenom telephone')
    .populate('medecin', 'nom prenom specialite')
    .sort({ date: 1 });

    res.json(rendezvous);
  } catch (error) {
    console.error('Erreur récupération rendez-vous du jour:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;