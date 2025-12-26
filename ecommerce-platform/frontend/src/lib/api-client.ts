import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const apiClient = {
    // Products
    getProducts: () => api.get('/api/products'),
    getProduct: (id: string) => api.get(`/api/products/${id}`),

    // Cart
    getCart: () => api.get('/api/cart'),
    addToCart: (productId: string, quantity: number) =>
        api.post('/api/cart/items', { productId, quantity }),
    updateCartItem: (itemId: string, quantity: number) =>
        api.patch(`/api/cart/items/${itemId}`, { quantity }),
    removeFromCart: (itemId: string) => api.delete(`/api/cart/items/${itemId}`),

    // Orders
    createOrder: (data: any) => api.post('/api/orders', data),
    getOrders: () => api.get('/api/orders'),
    getOrder: (id: string) => api.get(`/api/orders/${id}`),

    // Auth
    login: (email: string, password: string) =>
        api.post('/api/auth/login', { email, password }),
    register: (data: any) => api.post('/api/auth/register', data),
    logout: () => api.post('/api/auth/logout'),

    // User
    getProfile: () => api.get('/api/users/profile'),
    updateProfile: (data: any) => api.patch('/api/users/profile', data),
};

export default api;
