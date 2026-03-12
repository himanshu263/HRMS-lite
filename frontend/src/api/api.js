import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with an error status
      const data = error.response.data;
      if (data && data.errors) {
        // Format errors from our custom exception handler
        const messages = [];
        for (const [field, fieldErrors] of Object.entries(data.errors)) {
          if (field === 'non_field_errors' || field === 'detail') {
            messages.push(...fieldErrors);
          } else {
            fieldErrors.forEach(msg => messages.push(`${field}: ${msg}`));
          }
        }
        error.formattedMessage = messages.join('\n');
        error.fieldErrors = data.errors;
      } else if (data && data.detail) {
        error.formattedMessage = data.detail;
      } else {
        error.formattedMessage = 'An unexpected error occurred.';
      }
    } else if (error.request) {
      error.formattedMessage = 'Unable to connect to the server. Please check your connection.';
    } else {
      error.formattedMessage = error.message || 'An unexpected error occurred.';
    }
    return Promise.reject(error);
  }
);

// ===== Employee API =====
export const employeeAPI = {
  getAll: (params = {}) => api.get('/employees/', { params }),
  getById: (id) => api.get(`/employees/${id}/`),
  create: (data) => api.post('/employees/', data),
  delete: (id) => api.delete(`/employees/${id}/`),
};

// ===== Attendance API =====
export const attendanceAPI = {
  getAll: (params = {}) => api.get('/attendance/', { params }),
  create: (data) => api.post('/attendance/', data),
};

// ===== Dashboard API =====
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/'),
};

// ===== Departments API =====
export const departmentsAPI = {
  getAll: () => api.get('/departments/'),
};

export default api;
