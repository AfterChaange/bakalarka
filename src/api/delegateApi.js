import { httpClient } from './httpClient';

export const delegateApi = {
    participants: (delegateId) => httpClient.get(`/delegate/participants/${delegateId}`).then(response => response.data),
    availableParticipants: (delegateId) => httpClient.get(`/delegate/available-participants/${delegateId}`).then(response => response.data),
    assign: (delegateId, participantId) => httpClient.post(`/delegate/assign-participant/${delegateId}`, { participantId }).then(response => response.data),
    reject: (delegateId, participantId) => httpClient.post(`/delegate/reject-participant/${delegateId}`, { participantId }).then(response => response.data),
    universities: (delegateId) => httpClient.get(`/delegate/${delegateId}/universities`).then(response => response.data),
    universityRequests: (delegateId) => httpClient.get(`/delegate/${delegateId}/university-requests`).then(response => response.data),
    requestUniversity: (delegateId, universityId) => httpClient.post(`/delegate/${delegateId}/university-requests`, { universityId }).then(response => response.data),
    allUniversityRequests: () => httpClient.get('/delegate/university-requests').then(response => response.data),
    reviewUniversityRequest: (requestId, approve) => httpClient.put(`/delegate/university-requests/${requestId}`, { approve }).then(response => response.data),
};
