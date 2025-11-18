import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.error || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

// ==================== Column API ====================
export const columnAPI = {
  getAll: (templateId) => api.get('/columns', { params: { templateId } }),
  getById: (id) => api.get(`/columns/${id}`),
  create: (data) => api.post('/columns', data),
  update: (id, data) => api.put(`/columns/${id}`, data),
  delete: (id) => api.delete(`/columns/${id}`),
  reorder: (positions) => api.put('/columns/reorder', { positions }),
};

// ==================== Template API ====================
export const templateAPI = {
  getAll: () => api.get('/templates'),
  getActive: () => api.get('/templates/active'),
  getById: (id) => api.get(`/templates/${id}`),
  getWithColumns: (id) => api.get(`/templates/${id}/with-columns`),
  create: (data) => api.post('/templates', data),
  update: (id, data) => api.put(`/templates/${id}`, data),
  activate: (id) => api.put(`/templates/${id}/activate`),
  delete: (id) => api.delete(`/templates/${id}`),
};

// ==================== Data API ====================
export const dataAPI = {
  getAll: (params) => api.get('/data', { params }),
  getById: (id) => api.get(`/data/${id}`),
  create: (data, templateId) => api.post('/data', { data, templateId }),
  update: (id, data) => api.put(`/data/${id}`, { data }),
  delete: (id) => api.delete(`/data/${id}`),
  bulkDelete: (ids) => api.post('/data/bulk-delete', { ids }),
  bulkUpdate: (ids, updates) => api.post('/data/bulk-update', { ids, updates }),
  bulkCreate: (entries, templateId) => api.post('/data/bulk-create', { entries, templateId }),
  search: (query, templateId) => api.get('/data/search', { params: { q: query, templateId } }),
  getStats: (templateId) => api.get('/data/stats', { params: { templateId } }),
};

// ==================== Form API ====================
export const formAPI = {
  getAll: () => api.get('/forms'),
  getById: (id) => api.get(`/forms/${id}`),
  getPublicForm: (formId) => api.get(`/forms/public/${formId}`),
  create: (data) => api.post('/forms', data),
  update: (id, data) => api.put(`/forms/${id}`, data),
  delete: (id) => api.delete(`/forms/${id}`),
  submitForm: (formId, data) => api.post(`/forms/public/${formId}/submit`, data),
  getSubmissions: (id, params) => api.get(`/forms/${id}/submissions`, { params }),
  importSubmissions: (id, submissionIds) => api.post(`/forms/${id}/import-submissions`, { submissionIds }),
  getStats: (id) => api.get(`/forms/${id}/stats`),
};

// ==================== Import API ====================
export const importAPI = {
  uploadExcel: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/import/excel', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  processImport: (data, columnMapping, templateId, fileName) =>
    api.post('/import/process', { data, columnMapping, templateId, fileName }),
  importGoogleSheets: (url, columnMapping, templateId) =>
    api.post('/import/google-sheets', { url, columnMapping, templateId }),
  getHistory: (limit) => api.get('/import/history', { params: { limit } }),
  getStats: () => api.get('/import/stats'),
};

// ==================== Export API ====================
export const exportAPI = {
  exportCSV: (params) => {
    const queryString = new URLSearchParams(params).toString();
    window.open(`${API_BASE_URL}/export/csv?${queryString}`, '_blank');
  },
  exportTemplate: (templateId) => {
    return api.post('/export/template', { templateId }, { responseType: 'blob' })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `template-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
  },
  exportConfig: (templateId) => {
    window.open(`${API_BASE_URL}/export/config?templateId=${templateId}`, '_blank');
  },
};

export default api;
