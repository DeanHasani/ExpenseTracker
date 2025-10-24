import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Category API calls
export const categoryAPI = {
  getAll: () => axios.get(`${API_URL}/categories`),
  getById: (id) => axios.get(`${API_URL}/categories/${id}`),
  create: (name) => axios.post(`${API_URL}/categories`, { name }),
  delete: (id) => axios.delete(`${API_URL}/categories/${id}`)
};

// Expense API calls
export const expenseAPI = {
  getAll: () => axios.get(`${API_URL}/expenses`),
  getById: (id) => axios.get(`${API_URL}/expenses/${id}`),
  create: (data) => axios.post(`${API_URL}/expenses`, data),
  delete: (id) => axios.delete(`${API_URL}/expenses/${id}`),
  getTotal: () => axios.get(`${API_URL}/expenses/stats/total`)
};