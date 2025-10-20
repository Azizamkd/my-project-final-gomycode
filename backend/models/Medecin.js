const mongoose = require('mongoose');

const MedecinSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true
  },
  specialite: {
    type: String,
    required: [true, 'La spécialité est obligatoire'],
    enum: [
      'Médecin Généraliste',
      'Cardiologue',
      'Dermatologue',
      'Pédiatre',
      'Gynécologue',
      'Psychiatre',
      'Radiologue',
      'Chirurgien',
      'Urgentiste',
      'Autre'
    ]
  },
  telephone: {
    type: String,
    required: [true, 'Le téléphone est obligatoire'],
    match: [/^[0-9]{10}$/, 'Format de téléphone invalide']
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true
  },
  numeroRPPS: {
    type: String,
    required: [true, 'Le numéro RPPS est obligatoire'],
    unique: true
  },
  horairesTravail: {
    lundi: { start: String, end: String, actif: Boolean },
    mardi: { start: String, end: String, actif: Boolean },
    mercredi: { start: String, end: String, actif: Boolean },
    jeudi: { start: String, end: String, actif: Boolean },
    vendredi: { start: String, end: String, actif: Boolean },
    samedi: { start: String, end: String, actif: Boolean }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Medecin', MedecinSchema);