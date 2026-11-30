import axios from 'axios';
import { API_URL } from '../config/environment';

export const httpClient = axios.create({
    baseURL: `${API_URL}/api`,
    timeout: 15000,
    headers: { Accept: 'application/json' },
});

export function getApiError(error, fallback = 'Request failed.') {
    if (!error?.response) return 'Unable to reach the server. Please try again.';
    const data = error.response.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.error) return data.error;
    return fallback;
}

export function responseData(response) {
    return response.data;
}
