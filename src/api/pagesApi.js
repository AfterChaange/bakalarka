import { httpClient } from './httpClient';

export const pagesApi = {
    list: () => httpClient.get('/pages').then(response => response.data),
    create: (payload) => httpClient.post('/pages', payload).then(response => response.data),
    update: (id, payload) => httpClient.put(`/pages/${id}`, payload).then(response => response.data),
    toggle: (id) => httpClient.put(`/pages/${id}/toggle-block`).then(response => response.data),
    remove: (id) => httpClient.delete(`/pages/${id}`).then(response => response.data),
    bySlug: (slug) => httpClient.get('/pages').then(response => response.data.find(page => page.slug === slug && page.active)),
};
