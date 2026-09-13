import axios, { type AxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { attachAuthToken, handleResponse, handleResponseError } from './interceptors';

const client = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
});

// Attach the Bearer token when present.
client.interceptors.request.use(attachAuthToken);

// The response interceptor unwraps one level: it resolves with the backend
// envelope body (response.data) instead of the full Axios response.
client.interceptors.response.use(handleResponse, handleResponseError);

export const httpClient = {
  get: <T>(url: string, config?: AxiosRequestConfig) => client.get<T, T>(url, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) => client.delete<T, T>(url, config),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    client.post<T, T>(url, data, config),
  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    client.put<T, T>(url, data, config),
  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    client.patch<T, T>(url, data, config),
};