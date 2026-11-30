import { httpClient } from './httpClient';

export const postsApi = {
    list: () => httpClient.get('/posts').then(response => response.data),
    bySlug: (slug) => httpClient.get(`/posts/slug/${encodeURIComponent(slug)}`).then(response => response.data),
    create: (payload) => httpClient.post('/posts', payload).then(response => response.data),
    update: (id, payload) => httpClient.put(`/posts/${id}`, payload).then(response => response.data),
    toggle: (id) => httpClient.put(`/posts/${id}/toggle-block`).then(response => response.data),
};
