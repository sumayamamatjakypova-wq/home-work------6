import { api } from './axiosInstance';

export const registerUser = async (userData) => {
  const { data } = await api.post('/users', { user: userData });
  return data.user;
};

export const loginUser = async (credentials) => {
  const { data } = await api.post('/users/login', { user: credentials });
  return data.user;
};

export const getCurrentUser = async () => {
  const { data } = await api.get('/user');
  return data.user;
};

export const updateUserProfile = async (updatedData) => {
  const { data } = await api.put('/user', { user: updatedData });
  return data.user;
};
