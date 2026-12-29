import api from './api.js';

export const advisoryService = {
  async generate(payload) {
    const { data } = await api.post('/advisory/generate', payload);
    return data;
  },
  async getHistory(params = {}) {
    const { data } = await api.get('/advisory/history', { params });
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/advisory/${id}`);
    return data.data.advisory;
  },
};
