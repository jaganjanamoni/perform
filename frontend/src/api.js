const isElectron = window.location.protocol === 'file:';

export const API_BASE_URL = isElectron
  ? 'http://127.0.0.1:5100'
  : '';

export const apiUrl = (path) => `${API_BASE_URL}${path}`;