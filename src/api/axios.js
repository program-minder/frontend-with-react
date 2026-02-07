import axios from 'axios';

const API_BASE_URL = 'http://localhost:8082';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  sendOtp: (phone) => api.post('/auth/send-otp', { phone }),
  verifyOtp: (phone, otp) => api.post('/auth/verify-otp', { phone, otp }),
};

// Hospital APIs
export const hospitalAPI = {
  getAll: () => api.get('/hospitals'),
  getPending: () => api.get('/admin/hospitals/pending'),
  approve: (hospitalId) => api.put(`/admin/hospitals/approve/${hospitalId}`),
};

// Doctor APIs
export const doctorAPI = {
  getByHospital: (hospitalId) => api.get(`/doctors/${hospitalId}`),
  create: (data) => api.post('/doctors', data),
};

// Session APIs
export const sessionAPI = {
  start: (data) => api.post('/sessions/start', data),
  getStatus: (sessionId) => api.get(`/sessions/status/${sessionId}`),
  nextToken: (sessionId) => api.put(`/sessions/next-token/${sessionId}`),
  close: (sessionId) => api.post(`/sessions/close/${sessionId}`),
};

// Appointment APIs
export const appointmentAPI = {
  book: (data) => api.post('/appointments/book', data),
  getMyAppointments: (patientId) => api.get(`/appointments/my/${patientId}`),
};

export default api;
