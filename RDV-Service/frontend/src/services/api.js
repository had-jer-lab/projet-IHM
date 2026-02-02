import axios from 'axios';

// Determine API base URL based on environment
const getApiBaseUrl = () => {
  // Use relative path - Nginx will proxy /api to the backend
  // This works in both development and Docker
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error.message);
    return Promise.reject(error);
  }
);

// ========================
// RENDEZ-VOUS API
// ========================

const api2 = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add headers from localStorage
api2.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('user');
    if (raw) {
      const user = JSON.parse(raw);
      if (user && user.id) {
        config.headers['X-User-Id'] = String(user.id);
        if (user.role) config.headers['X-User-Role'] = String(user.role);
        if (user.name || user.nom) config.headers['X-User-Name'] = String(user.name || user.nom);
      }
    }
  } catch (e) {
    console.debug('Failed to parse user from localStorage:', e);
  }
  return config;
});

api2.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error.message);
    return Promise.reject(error);
  }
);

export const rdvAPI = {
  // Get all appointments
  getAll: () => api.get('/rdv'),
  
  // Get specific appointment
  getById: (id) => api.get(`/rdv/${id}`),
  
  // Create new appointment
  create: (data) => api.post('/rdv', data),
  
  // Update appointment
  update: (id, data) => api.put(`/rdv/${id}`, data),
  
  // Delete appointment
  delete: (id) => api.delete(`/rdv/${id}`),
  
  // Get today's appointments
  getToday: () => api.get('/rdv/today'),
  
  // Get today's appointments for logged-in doctor
  getTodayDoctor: () => api2.get('/rdv/doctor/today'),
  
  // Get last appointment for patient
  getLastByPatient: (patientId) => api.get(`/rdv/patient/${patientId}/last`),
  
  // Get all patients via RDV backend proxy
  getPatients: async () => {
    try {
      const response = await api.get('/patients');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch patients:', error);
      return [];
    }
  },
  
  // Get all doctors via RDV backend proxy
  getDoctors: async () => {
    try {
      const response = await api.get('/doctors');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      return [];
    }
  },
};

// ========================
// FACTURES API
// ========================

export const facturesAPI = {
  // Get all invoices
  getAll: () => api.get('/factures'),
  
  // Get specific invoice
  getById: (id) => api.get(`/factures/${id}`),
  
  // Create new invoice
  create: (data) => api.post('/factures', data),
  
  // Update invoice
  update: (id, data) => api.put(`/factures/${id}`, data),
  
  // Delete invoice
  delete: (id) => api.delete(`/factures/${id}`),
  
  // Get invoices by patient
  getByPatient: (patientId) => api.get(`/factures/patient/${patientId}`),
};

// ========================
// STATS API
// ========================

export const statsAPI = {
  // Get current year stats
  getCurrent: () => api.get('/stats'),
  
  // Get historical stats
  getHistorique: () => api.get('/stats/historique'),
};

// ========================
// CONFIG API
// ========================

export const configAPI = {
  // Get external service URLs
  getConfig: () => api.get('/config'),
  
  // Get patients via RDV backend proxy
  getPatients: () => api.get('/api/patients'),
  
  // Get doctors via RDV backend proxy
  getDoctors: () => api.get('/api/doctors'),
};

// ========================
// EXTERNAL SERVICES API (Legacy - for direct calls if needed)
// ========================

export const externalAPI = {
  // Get all patients - uses RDV backend as proxy
  getPatients: async () => {
    try {
      const response = await axios.get('/api/api/patients', { 
        timeout: 5000,
        headers: {
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch patients:', error.message);
      return [];
    }
  },
  
  // Get all doctors - uses RDV backend as proxy
  getDoctors: async () => {
    try {
      const response = await axios.get('/api/api/doctors', { 
        timeout: 5000,
        headers: {
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch doctors:', error.message);
      return [];
    }
  },
};

export default api;