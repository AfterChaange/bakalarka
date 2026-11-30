import { httpClient } from './httpClient';

export const competitionYearsApi = {
    list: () => httpClient.get('/competition-years').then(response => response.data),
    active: () => httpClient.get('/competition-years/active').then(response => response.data),
    create: (payload) => httpClient.post('/competition-years', payload).then(response => response.data),
    activate: (id) => httpClient.put(`/competition-years/${id}/activate`).then(response => response.data),
    remove: (id) => httpClient.delete(`/competition-years/${id}`).then(response => response.data),
};
