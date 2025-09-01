import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://localhost:3001/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 5000 // 5 second timeout
});

// Add a request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('Response error:', error);        // Handle network errors with more specific messages
        if (!error.response) {
            const errorMessage = error.code === 'ECONNREFUSED' 
                ? 'Cannot connect to the server. Please make sure the backend server is running.'
                : error.message || 'Network error occurred';
            return Promise.reject({
                error: errorMessage
            });
        }

        // Handle authentication errors
        if (error.response.status === 401) {
            localStorage.removeItem('token');
            // Only redirect to login if we're not already there
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        
        // Format error message for consistent error handling
        const errorMessage = error.response?.data?.error || 
            error.response?.data?.message || 
            error.message || 
            'An unexpected error occurred';
            
        return Promise.reject({
            error: errorMessage,
            status: error.response?.status,
            originalError: error
        });
    }
);

export default axiosInstance;
