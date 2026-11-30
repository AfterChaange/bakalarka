import { httpClient } from './httpClient';

export const sponsorsApi = {
    list: () => httpClient.get('/widgets/sponsors').then(response => response.data),
    create: (sponsor) => httpClient.post('/widgets/sponsors', sponsor).then(response => response.data),
    delete: (id) => httpClient.delete(`/widgets/sponsors/${id}`).then(response => response.data),
};
