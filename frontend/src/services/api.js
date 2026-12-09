import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('tn_token')) {
      localStorage.removeItem('tn_token');
      if (!['/login', '/register', '/'].includes(window.location.pathname)) window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

/** Private files need the bearer token, so they are fetched as blobs. */
export const fetchAttachmentBlob = async (id) => {
  const res = await api.get(`/attachments/${id}/download`, { responseType: 'blob' });
  return res.data;
};
export const downloadAttachment = async (id, name) => {
  const url = URL.createObjectURL(await fetchAttachmentBlob(id));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default api;
