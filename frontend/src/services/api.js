import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Create an axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Add a request interceptor to add the token to all requests
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Authentication services
export const authService = {
  register: (userData) => api.post('/register', userData),
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
  getCurrentUser: () => api.get('/user'),
};

// User management services (Admin)
export const userService = {
  getAll: () => api.get('/users'),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Jardinier services
export const jardinierService = {
  getAll: () => api.get('/jardiniers'),
  getById: (id) => api.get(`/jardiniers/${id}`),
  create: (data) => api.post('/jardiniers', data),
  update: (id, data) => api.put(`/jardiniers/${id}`, data),
  delete: (id) => api.delete(`/jardiniers/${id}`),
};

// Jardin services
export const jardinService = {
  getAll: (ville = null) => {
    const params = ville ? { ville } : {};
    return api.get('/jardins', { params });
  },
  getById: (id) => api.get(`/jardins/${id}`),
  create: (data) => api.post('/jardins', data),
  update: (id, data) => api.put(`/jardins/${id}`, data),
  delete: (id) => api.delete(`/jardins/${id}`),
};

// Plante services
export const planteService = {
  getAll: () => api.get('/plantes'),
  getById: (id) => api.get(`/plantes/${id}`),
  create: (data) => api.post('/plantes', data),
  update: (id, data) => api.put(`/plantes/${id}`, data),
  delete: (id) => api.delete(`/plantes/${id}`),
};

// Contenu services
export const contenuService = {
  getByJardin: (jardinId) => api.get('/contenus', { params: { jardin_id: jardinId } }),
  getById: (id) => api.get(`/contenus/${id}`),
  create: (data) => api.post('/contenus', data),
  update: (id, data) => api.put(`/contenus/${id}`, data),
  delete: (id) => api.delete(`/contenus/${id}`),
};

export default api; 