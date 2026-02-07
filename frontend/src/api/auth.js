import axios from 'axios';

const API = axios.create({
  baseURL: '/api'
});

export const register = (email, name, password, passwordConfirm) => {
  return API.post('/auth/register', { email, name, password, passwordConfirm });
};

export const login = (email, password) => {
  return API.post('/auth/login', { email, password });
};

export default API;
