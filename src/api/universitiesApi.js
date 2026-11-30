import { httpClient } from './httpClient';

export const universitiesApi = {
    search: (query) => httpClient.get('/universities/search', { params: { query } }).then(response => response.data),
    findOrCreate: (payload) => httpClient.post('/universities/find-or-create', payload).then(response => response.data),
    list: () => httpClient.get('/universities').then(response => response.data),
};
