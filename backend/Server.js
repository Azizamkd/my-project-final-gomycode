const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

// Initialisation Express
const app = express();

// Connexion à la base de données
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes de base
app.get('/', (req, res) => {
  res.json({ 
    message: '🏥 API Para-Médicale Fonctionne!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Routes API
app.use('/api/patients', require('./routes/patients'));
app.use('/api/rendezvous', require('./routes/rendezvous'));
app.use('/api/medecins', require('./routes/medecins'));
app.use('/api/auth', require('./routes/auth'));

// Route pour vérifier la santé de l'API
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// Middleware de gestion des erreurs
app.use((error, req, res, next) => {
  console.error('🔥 Erreur:', error);
  res.status(500).json({ 
    message: 'Erreur serveur interne',
    error: process.env.NODE_ENV === 'development' ? error.message : {}
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({ 
    message: 'Route non trouvée',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📊 Environnement: ${process.env.NODE_ENV}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
});