import { httpClient } from './httpClient';

export const menuApi = {
    list: () => httpClient.get('/menu').then(response => response.data),
    save: (items) => httpClient.post('/menu', items).then(response => response.data),
    remove: (id) => httpClient.delete(`/menu/${id}`).then(response => response.data),
};
