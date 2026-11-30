import { httpClient } from './httpClient';

export const optionsApi = {
    list: () => httpClient.get('/options').then(response => response.data),
    update: (id, value) => httpClient.put(`/options/${id}`, { value }).then(response => response.data),
};
