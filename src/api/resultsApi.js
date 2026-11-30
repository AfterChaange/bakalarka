import { httpClient } from './httpClient';
import { API_URL } from '../config/environment';

export const resultsApi = {
    list: () => httpClient.get('/results').then(response => response.data),
    update: (id, payload) => httpClient.put(`/results/${id}`, payload).then(response => response.data),
    importExcel: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return httpClient.post('/results/import/excel', formData).then(response => response.data);
    },
    exportUrl: () => `${API_URL}/api/results/export/excel`,
};
