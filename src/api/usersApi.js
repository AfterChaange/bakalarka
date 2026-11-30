import { httpClient } from './httpClient';

export const usersApi = {
    login: (credentials) => httpClient.post('/users/login', credentials).then(response => response.data),
    register: (payload) => httpClient.post('/users/register', payload).then(response => response.data),
    list: () => httpClient.get('/users').then(response => response.data),
    updateRole: (id, role) => httpClient.put(`/users/${id}/role`, { role }).then(response => response.data),
    updateApproval: (id, approve) => httpClient.put(`/users/${id}/approve`, { approve }).then(response => response.data),
};
