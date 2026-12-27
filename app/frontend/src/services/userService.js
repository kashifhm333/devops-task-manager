import api from './api';

export const userService = {
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data.data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.put('/users/profile', payload);
    return data.data.user;
  },
};

