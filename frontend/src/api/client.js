import axios from 'axios';
import { retrieveRawInitData } from '@tma.js/sdk';

if (window.Telegram?.WebApp) {
  window.Telegram.WebApp.ready();
}

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  // retrieveRawInitData() возвращает сырую строку initData из любого источника.
  // В dev-режиме она наполняется mockEnv.js, в Telegram — реальным клиентом.
  let authData = retrieveRawInitData();

  if (!authData) {
    const hashData = window.location.hash.split('tgWebAppData=')[1]?.split('&')[0];
    if (hashData) {
      authData = decodeURIComponent(hashData);
    }
  }

  config.headers['X-TG-Data'] = authData || 'NO_TG_DATA_FROM_FRONT';
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'Произошла неизвестная ошибка';
    const status = error.response?.status;

    // Оставляем только логирование в консоль для дебага
    console.error(`[API Error] Status: ${status}, Message: ${message}`);

    return Promise.reject(error);
  }
);

export default api;