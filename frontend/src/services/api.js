import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const subscriptionApi = {
  getVapidKey: () => api.get('/subscriptions/vapid-key'),

  subscribe: (subscriptionData) => api.post('/subscriptions/subscribe', subscriptionData),

  unsubscribe: (endpoint) => api.delete('/subscriptions/unsubscribe', { data: { endpoint } }),

  getSubscriptions: () => api.get('/subscriptions'),

  testNotification: (endpoint) => api.post('/subscriptions/test', { endpoint }),
};

export const campaignApi = {
  create: (campaignData) => api.post('/campaigns', campaignData),

  getAll: () => api.get('/campaigns'),

  getById: (id) => api.get(`/campaigns/${id}`),

  pause: (id) => api.patch(`/campaigns/${id}/pause`),

  resume: (id) => api.patch(`/campaigns/${id}/resume`),

  update: (id, campaignData) => api.patch(`/campaigns/${id}`, campaignData),

  delete: (id) => api.delete(`/campaigns/${id}`),

};

export const utils = {
  formatSubscription: (subscription) => {

    if (!subscription) {
      throw new Error('Subscription is null or undefined');
    }

    if (!subscription.endpoint) {
      throw new Error('Subscription endpoint is missing');
    }

    let p256dhKey, authKey;

    if (subscription.keys && subscription.keys.p256dh && subscription.keys.auth) {
      p256dhKey = subscription.keys.p256dh;
      authKey = subscription.keys.auth;
    } else if (subscription.getKey) {
      try {
        const p256dhBuffer = subscription.getKey('p256dh');
        const authBuffer = subscription.getKey('auth');

        if (p256dhBuffer && authBuffer) {
          p256dhKey = utils.arrayBufferToBase64(p256dhBuffer);
          authKey = utils.arrayBufferToBase64(authBuffer);
        }
      } catch (error) {
        throw new Error('Failed to get keys using getKey method');
      }
    }

    if (!p256dhKey || !authKey) {
      throw new Error('Could not extract p256dh and auth keys from subscription');
    }

    const formatted = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: p256dhKey,
        auth: authKey,
      },
      userAgent: navigator.userAgent,
    };

    return formatted;
  },

  arrayBufferToBase64: (buffer) => {
    const bytes = new Uint8Array(buffer);
    const binary = Array.from(bytes).map(byte => String.fromCharCode(byte)).join('');
    return btoa(binary);
  },

  base64ToUint8Array: (base64String) => {

    try {
      const cleanBase64 = base64String.replace(/\s/g, '');
      const padding = '='.repeat((4 - (cleanBase64.length % 4)) % 4);
      const base64 = (cleanBase64 + padding).replace(/-/g, '+').replace(/_/g, '/');
      const rawData = atob(base64);
      const outputArray = new Uint8Array(rawData.length);

      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }

      return outputArray;
    } catch (error) {
      throw new Error('Invalid VAPID key format');
    }
  },

  formatStatus: (status) => {
    const statusMap = {
      'pending': { text: 'Pending', class: 'status-warning' },
      'running': { text: 'Running', class: 'status-info' },
      'completed': { text: 'Completed', class: 'status-success' },
      'failed': { text: 'Failed', class: 'status-error' },
      'paused': { text: 'Paused', class: 'status-warning' },
    };

    return statusMap[status] || { text: status, class: 'status-info' };
  },

  utcToLocalDatetimeInput: (utcDateString) => {
    if (!utcDateString) return '';
    const date = new Date(utcDateString);
    const pad = (n) => String(n).padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  },

  localInputToISOString: (localDateTimeString) => {
    if (!localDateTimeString) return undefined;
    const [datePart, timePart] = localDateTimeString.split('T');
    if (!datePart || !timePart) return undefined;
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    const localDate = new Date(year, month - 1, day, hour, minute, 0, 0);

    return localDate.toISOString();
  }
};

export default api;
