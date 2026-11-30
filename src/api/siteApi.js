import { httpClient } from './httpClient';

export const siteApi = {
    menu: () => httpClient.get('/menu').then(response => response.data),
    activeYear: () => httpClient.get('/competition-years/active').then(response => response.data),
};
