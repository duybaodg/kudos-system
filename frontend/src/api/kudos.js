import api from './api';

export const kudosService = {
  async getKudos() {
    const response = await api.get('/kudos');
    return response.data;
  },

  async createKudos(recipientId, message) {
    const response = await api.post('/kudos', { recipient_id: recipientId, message });
    return response.data;
  },

  async getUsers() {
    const response = await api.get('/kudos/users');
    return response.data;
  },

  async getHiddenKudos() {
    const response = await api.get('/kudos/admin/hidden');
    return response.data;
  },

  async hideKudos(id) {
    const response = await api.patch(`/kudos/${id}/hide`);
    return response.data;
  },

  async restoreKudos(id) {
    const response = await api.patch(`/kudos/${id}/restore`);
    return response.data;
  },
};
