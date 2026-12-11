import axios from 'axios';

// No navegador: NEXT_PUBLIC_API_URL (gravado no build; pode ser relativo, ex.: /api/v1 atrás do mesmo proxy).
// No servidor Next (páginas que buscam dados na renderização): SPRING_BOOT_API_URL, lido na execução. O endereço do
// navegador não serve dentro do contêiner: localhost lá não é o backend, e a página mostrava "falha na comunicação".
const serverBaseUrl = process.env.SPRING_BOOT_API_URL
  ? `${process.env.SPRING_BOOT_API_URL.replace(/\/+$/, '')}/api/v1`
  : undefined;

export const apiClient = axios.create({
  baseURL:
    (typeof window === 'undefined' ? serverBaseUrl : undefined) ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://127.0.0.1:8883/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Return a proper Error object so catch (e) can access e.message
    if (error.response?.data) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject(error);
  }
);
