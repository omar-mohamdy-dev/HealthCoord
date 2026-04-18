import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/auth-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor — attach access token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — handle 401 and token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = useAuthStore.getState().refreshToken;

      if (!refreshToken) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = data.data;

        useAuthStore.getState().setTokens(accessToken, newRefreshToken);
        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ─── API client methods ────────────────────────────────────────

export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then((r) => r.data),
  register: (data: any) =>
    api.post('/auth/register', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }).then((r) => r.data),
};

export const ordersApi = {
  create: (data: any) => api.post('/orders', data).then((r) => r.data),
  list: (params?: any) => api.get('/orders', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/orders/${id}`).then((r) => r.data),
  getOne: (id: string) => api.get(`/orders/${id}`).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/orders/${id}`, data).then((r) => r.data),
  updateStatus: (id: string, data: any) =>
    api.patch(`/orders/${id}/status`, data).then((r) => r.data),
  assignVendor: (id: string, vendorId: string) =>
    api.post(`/orders/${id}/assign-vendor`, { vendorId }).then((r) => r.data),
};

export const patientsApi = {
  create: (data: any) => api.post('/patients', data).then((r) => r.data),
  list: (params?: any) => api.get('/patients', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/patients/${id}`).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/patients/${id}`, data).then((r) => r.data),
};

export const insuranceApi = {
  create: (data: any) => api.post('/insurance', data).then((r) => r.data),
  getByPatient: (patientId: string) =>
    api.get(`/insurance/patient/${patientId}`).then((r) => r.data),
  getById: (id: string) => api.get(`/insurance/${id}`).then((r) => r.data),
  verify: (id: string, data: any) =>
    api.patch(`/insurance/${id}/verify`, data).then((r) => r.data),
};

export const documentsApi = {
  upload: (formData: FormData) =>
    api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
  list: (params?: any) => api.get('/documents', { params }).then((r) => r.data),
  getDownloadUrl: (id: string) =>
    api.get(`/documents/${id}/download`).then((r) => r.data),
  delete: (id: string) => api.delete(`/documents/${id}`).then((r) => r.data),
};

export const messagesApi = {
  send: (data: any) => api.post('/messages', data).then((r) => r.data),
  getInbox: (params?: any) => api.get('/messages/inbox', { params }).then((r) => r.data),
  getThread: (threadId: string) =>
    api.get(`/messages/thread/${threadId}`).then((r) => r.data),
};

export const notificationsApi = {
  list: (params?: any) => api.get('/notifications', { params }).then((r) => r.data),
  markRead: (id: string) =>
    api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard').then((r) => r.data),
  getTrends: (params?: any) =>
    api.get('/analytics/trends', { params }).then((r) => r.data),
};

export const clinicsApi = {
  list: (params?: any) => api.get('/clinics', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/clinics/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/clinics', data).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/clinics/${id}`, data).then((r) => r.data),
};

export const vendorsApi = {
  list: (params?: any) => api.get('/vendors', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/vendors/${id}`).then((r) => r.data),
  getInventory: (id: string, params?: any) =>
    api.get(`/vendors/${id}/inventory`, { params }).then((r) => r.data),
};

export const auditApi = {
  list: (params?: any) => api.get('/audit', { params }).then((r) => r.data),
};

export const invoicesApi = {
  create: (data: any) => api.post('/invoices', data).then((r) => r.data),
  list: (params?: any) => api.get('/invoices', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/invoices/${id}`).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/invoices/${id}/status`, { status }).then((r) => r.data),
};

export const usersApi = {
  list: (params?: any) => api.get('/users', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/users/${id}`).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/users/${id}/status`, { status }).then((r) => r.data),
  updateProfile: (data: any) => api.put('/users/profile', data).then((r) => r.data),
  changePassword: (data: any) =>
    api.patch('/users/password', data).then((r) => r.data),
};

export const shipmentsApi = {
  create: (data: any) => api.post('/shipments', data).then((r) => r.data),
  list: (params?: any) => api.get('/shipments', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/shipments/${id}`).then((r) => r.data),
  getByOrder: (orderId: string) => api.get(`/shipments/order/${orderId}`).then((r) => r.data),
  track: (trackingNumber: string) =>
    api.get(`/shipments/track/${trackingNumber}`).then((r) => r.data),
  update: (id: string, data: any) => api.patch(`/shipments/${id}`, data).then((r) => r.data),
  addEvent: (id: string, event: any) =>
    api.post(`/shipments/${id}/events`, event).then((r) => r.data),
};

export const supportRequestsApi = {
  create: (data: any) => api.post('/support-requests', data).then((r) => r.data),
  list: (params?: any) => api.get('/support-requests', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/support-requests/${id}`).then((r) => r.data),
  update: (id: string, data: any) =>
    api.patch(`/support-requests/${id}`, data).then((r) => r.data),
  getStats: () => api.get('/support-requests/stats').then((r) => r.data),
};
