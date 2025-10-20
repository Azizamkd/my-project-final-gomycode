const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  dateNaissance: {
    type: Date,
    required: [true, 'La date de naissance est obligatoire'],
    validate: {
      validator: function(date) {
        return date < new Date();
      },
      message: 'La date de naissance doit être dans le passé'
    }
  },
  sexe: {
    type: String,
    enum: ['M', 'F'],
    required: true
  },
  telephone: {
    type: String,
    required: [true, 'Le téléphone est obligatoire'],
    match: [/^[0-9]{10}$/, 'Le format du téléphone est invalide (10 chiffres requis)']
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Format d\'email invalide']
  },
  adresse: {
    rue: {
      type: String,
      required: [true, 'La rue est obligatoire'],
      trim: true
    },
    ville: {
      type: String,
      required: [true, 'La ville est obligatoire'],
      trim: true
    },
    codePostal: {
      type: String,
      required: [true, 'Le code postal est obligatoire'],
      match: [/^[0-9]{5}$/, 'Le code postal doit contenir 5 chiffres']
    }
  },
  numeroSecuriteSociale: {
    type: String,
    unique: true,
    sparse: true,
    match: [/^[1-4][0-9]{2}(0[1-9]|1[0-2])(2[AB]|[0-9]{2})[0-9]{6}$/, 'Numéro de sécurité sociale invalide']
  },
  antecedentsMedicaux: {
    type: [String],
    default: []
  },
  allergies: {
    type: [String],
    default: []
  },
  groupeSanguin: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware pour mettre à jour la date de modification
PatientSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Méthode pour calculer l'âge
PatientSchema.virtual('age').get(function() {
  const today = new Date();
  const birthDate = new Date(this.dateNaissance);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Assurer que les virtuals sont inclus dans les JSON
PatientSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Patient', PatientSchema);