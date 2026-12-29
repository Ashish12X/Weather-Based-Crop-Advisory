import api from './api.js';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data.data.users;
  },
  async getUserById(id) {
    const { data } = await api.get(`/admin/users/${id}`);
    return data.data;
  },
  async getCrops() {
    const { data } = await api.get('/admin/crops');
    return data.data.crops;
  },
  async createCrop(payload) {
    const { data } = await api.post('/admin/crops', payload);
    return data;
  },
  async updateCrop(id, payload) {
    const { data } = await api.put(`/admin/crops/${id}`, payload);
    return data;
  },
  async deleteCrop(id) {
    const { data } = await api.delete(`/admin/crops/${id}`);
    return data;
  },
  async getRules() {
    const { data } = await api.get('/admin/rules');
    return data.data.rules;
  },
  async createRule(payload) {
    const { data } = await api.post('/admin/rules', payload);
    return data;
  },
  async updateRule(id, payload) {
    const { data } = await api.put(`/admin/rules/${id}`, payload);
    return data;
  },
  async deleteRule(id) {
    const { data } = await api.delete(`/admin/rules/${id}`);
    return data;
  },
  async getHistory(params = {}) {
    const { data } = await api.get('/admin/history', { params });
    return data.data;
  },
};
