import api from './api';

export const taskService = {
  getTasks: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/tasks', { params: cleanParams });
    return data.data;
  },

  getTaskById: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data.task;
  },

  createTask: async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },

  updateTask: async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data.task;
  },

  deleteTask: async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};

