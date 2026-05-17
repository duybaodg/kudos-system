import api from './api';

export const authService = {
  async register(username, password) {
    const response = await api.post('/auth/register', { username, password });
    return response.data;
  },

  async login(username, password) {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },

  logout() {
    localStorage.removeItem('kudos_token');
    localStorage.removeItem('kudos_user');
  },

  getToken() {
    return localStorage.getItem('kudos_token');
  },

  getUser() {
    const user = localStorage.getItem('kudos_user');
    return user ? JSON.parse(user) : null;
  },

  setAuth(user, token) {
    localStorage.setItem('kudos_token', token);
    localStorage.setItem('kudos_user', JSON.stringify(user));
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};
