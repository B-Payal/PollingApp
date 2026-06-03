import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Request interceptor to add Authorization header
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ Response interceptor (ADD THIS)
client.interceptors.response.use(
  (response) => {
    // If request is successful, just pass it through
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid → cleanup
      localStorage.removeItem('token');

      // Optional: redirect to login page
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// INTENTIONAL MISSING INTERCEPTOR:
// The student should implement a response interceptor to handle 401 status.
// Currently, error handling is left to the individual components.

export default client;
