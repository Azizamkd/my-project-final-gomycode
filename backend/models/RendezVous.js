const mongoose = require('mongoose');

const RendezVousSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Le patient est obligatoire']
  },
  medecin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medecin',
    required: [true, 'Le médecin est obligatoire']
  },
  date: {
    type: Date,
    required: [true, 'La date du rendez-vous est obligatoire'],
    validate: {
      validator: function(date) {
        return date > new Date();
      },
      message: 'La date du rendez-vous doit être dans le futur'
    }
  },
  duree: {
    type: Number,
    default: 30,
    min: [15, 'La durée minimum est de 15 minutes'],
    max: [120, 'La durée maximum est de 120 minutes']
  },
  typeConsultation: {
    type: String,
    enum: ['Consultation', 'Suivi', 'Urgence', 'Contrôle', 'Vaccination', 'Bilan'],
    required: true
  },
  motif: {
    type: String,
    required: [true, 'Le motif est obligatoire'],
    maxlength: [500, 'Le motif ne peut pas dépasser 500 caractères']
  },
  statut: {
    type: String,
    enum: ['Planifié', 'Confirmé', 'Annulé', 'Terminé', 'Absent'],
    default: 'Planifié'
  },
  notes: {
    type: String,
    maxlength: [1000, 'Les notes ne peuvent pas dépasser 1000 caractères']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour optimiser les recherches
RendezVousSchema.index({ date: 1 });
RendezVousSchema.index({ patient: 1 });
RendezVousSchema.index({ medecin: 1 });
RendezVousSchema.index({ statut: 1 });

// Middleware pour valider la disponibilité
RendezVousSchema.pre('save', async function(next) {
  if (this.isNew) {
    const conflit = await this.constructor.findOne({
      medecin: this.medecin,
      date: {
        $gte: new Date(this.date),
        $lt: new Date(this.date.getTime() + this.duree * 60000)
      },
      statut: { $in: ['Planifié', 'Confirmé'] }
    });
    
    if (conflit) {
      next(new Error('Le médecin a déjà un rendez-vous à cette heure'));
    }
  }
  next();
});

module.exports = mongoose.model('RendezVous', RendezVousSchema);