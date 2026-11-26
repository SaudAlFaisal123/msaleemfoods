import axios from 'axios';

function normalizeBaseUrl(rawUrl) {
  const fallback = 'https://m-saleem-foods.vercel.app/api';
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;

  let cleaned = rawUrl.trim();
  // Fix accidental single-slash protocol like "https:/example.com"
  cleaned = cleaned.replace(/^(https?):\/([^/])/, '$1://$2');

  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }

  cleaned = cleaned.replace(/\/+$/, '');
  if (!cleaned.endsWith('/api')) {
    cleaned = `${cleaned}/api`;
  }

  return cleaned;
}

const API = axios.create({
  baseURL: normalizeBaseUrl(import.meta.env.VITE_API_URL),
});

export default API;
