import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Attach JWT token automatically to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shareaplate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Extract readable error message from API responses
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

// Public
export const publicAPI = {
  getStats: () => api.get('/public/stats'),
};

// Auth
export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me'),
};

// User & Dashboard
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.put('/users/profile', payload),
  getDashboard: () => api.get('/users/dashboard'),
};

// Food Donations
export const donationAPI = {
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  getMine: () => api.get('/donations/my'),
  create: (formData) =>
    api.post('/donations', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/donations/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/donations/${id}`),
};

// Food Requests
export const requestAPI = {
  create: (payload) => api.post('/requests', payload),
  getMine: () => api.get('/requests/my'),
  getIncoming: () => api.get('/requests/incoming'),
  getByDonation: (donationId) => api.get(`/requests/donation/${donationId}`),
  updateStatus: (id, payload) => api.put(`/requests/${id}/status`, payload),
  cancel: (id) => api.put(`/requests/${id}/cancel`),
};

// Admin
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getDonations: (params) => api.get('/admin/donations', { params }),
  deleteDonation: (id) => api.delete(`/admin/donations/${id}`),
  getRequests: (params) => api.get('/admin/requests', { params }),
  updateRequestStatus: (id, payload) => api.put(`/admin/requests/${id}/status`, payload),
};

export default api;
