import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach optional auth headers if user info is stored in localStorage
// Only attach if user is defined and has necessary fields
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('user');
    if (raw) {
      const user = JSON.parse(raw);
      // Only set headers if user data exists
      if (user && user.id) {
        config.headers['X-User-Id'] = String(user.id);
        if (user.role) config.headers['X-User-Role'] = String(user.role);
        if (user.name || user.nom) config.headers['X-User-Name'] = String(user.name || user.nom);
      }
    }
  } catch (e) {
    // ignore parsing errors
    console.debug('Failed to parse user from localStorage:', e);
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error.message);
    return Promise.reject(error);
  }
);

// ========================
// PATIENTS API
// ========================

export const patientsAPI = {
  // Get all patients
  getAll: (searchQuery = '') => {
    const params = searchQuery ? { q: searchQuery } : {};
    return api.get('/patients', { params });
  },
  
  // Get specific patient
  getById: (id) => api.get(`/patients/${id}`),
  
  // Create new patient (with photo upload)
  create: (formData) => {
    return axios.post(`${API_BASE_URL}/patients`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Update patient (with photo upload)
  update: (id, formData) => {
    return axios.put(`${API_BASE_URL}/patients/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Delete patient
  delete: (id) => api.delete(`/patients/${id}`),
  
  // Get patient's last RDV
  getLastRdv: (patientId) => api.get(`/patients/${patientId}/last-rdv`),
};

// ========================
// OBSERVATIONS API
// ========================

export const observationsAPI = {
  // Add observation to patient
  create: (patientId, data) => api.post(`/patients/${patientId}/observations`, data),
};

// ========================
// ORDONNANCES API
// ========================

export const ordonnancesAPI = {
  // Create ordonnance for patient
  create: (patientId, data) => api.post(`/patients/${patientId}/ordonnances`, data),
  
  // Get PDF for ordonnance
  getPDF: (patientId, ordId) => {
    return axios.get(`${API_BASE_URL}/patients/${patientId}/ordonnances/${ordId}/pdf`, {
      responseType: 'blob',
    });
  },
};

// ========================
// CONFIG API
// ========================

export const configAPI = {
  // Get external service URLs
  getConfig: () => api.get('/config'),
};

export default api;