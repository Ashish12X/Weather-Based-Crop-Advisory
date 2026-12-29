import api from './api.js';

export const weatherService = {
  async searchLocations(query) {
    const { data } = await api.get('/weather/search', { params: { q: query, limit: 8 } });
    return data.data.locations;
  },
  async getCurrent(latitude, longitude, refresh = false) {
    const { data } = await api.get('/weather/current', {
      params: { lat: latitude, lon: longitude, refresh: refresh ? 'true' : undefined },
    });
    return data.data;
  },
  async getForecast(latitude, longitude, refresh = false) {
    const { data } = await api.get('/weather/forecast', {
      params: { lat: latitude, lon: longitude, refresh: refresh ? 'true' : undefined },
    });
    return data.data;
  },
};
