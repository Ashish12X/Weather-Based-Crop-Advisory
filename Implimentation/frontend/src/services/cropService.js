import api from './api.js';

export const cropService = {
  async getCrops(params = {}) {
    const { data } = await api.get('/crops', { params });
    return data.data.crops;
  },
  async getCropById(id) {
    const { data } = await api.get(`/crops/${id}`);
    return data.data.crop;
  },
};
