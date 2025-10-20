import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Création de l'instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Service d'authentification
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  register: (userData) => api.post('/auth/register', userData),
};

// Service des patients
export const patientService = {
  getAll: (params = {}) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  search: (term) => api.get(`/patients/search/${term}`),
};

// Service des rendez-vous
export const rendezVousService = {
  getAll: (params = {}) => api.get('/rendezvous', { params }),
  getToday: () => api.get('/rendezvous/today'),
  create: (data) => api.post('/rendezvous', data),
  update: (id, data) => api.put(`/rendezvous/${id}`, data),
  delete: (id) => api.delete(`/rendezvous/${id}`),
};

// Service des médecins
export const medecinService = {
  getAll: () => api.get('/medecins'),
  create: (data) => api.post('/medecins', data),
};

// Service de santé de l'API
export const healthService = {
  check: () => api.get('/health'),
};

export default api;