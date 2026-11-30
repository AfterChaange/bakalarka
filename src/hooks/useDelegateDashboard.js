import { useCallback, useEffect, useState } from 'react';
import { delegateApi } from '../api/delegateApi';
import { universitiesApi } from '../api/universitiesApi';
import { getApiError } from '../api/httpClient';

export function useDelegateDashboard(delegateId) {
    const [participants, setParticipants] = useState([]);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [universities, setUniversities] = useState([]);
    const [allUniversities, setAllUniversities] = useState([]);
    const [universityRequests, setUniversityRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pendingId, setPendingId] = useState(null);
    const [error, setError] = useState('');

    const refresh = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [assigned, available, managedUniversities, requests, allUniversities] = await Promise.all([
                delegateApi.participants(delegateId),
                delegateApi.availableParticipants(delegateId),
                delegateApi.universities(delegateId),
                delegateApi.universityRequests(delegateId),
                universitiesApi.list(),
            ]);
            setParticipants(assigned);
            setAvailableUsers(available);
            setUniversities(managedUniversities);
            setUniversityRequests(requests);
            setAllUniversities(allUniversities);
        } catch (requestError) {
            setError(getApiError(requestError, 'Failed to load participants.'));
        } finally {
            setLoading(false);
        }
    }, [delegateId]);

    useEffect(() => { refresh(); }, [refresh]);

    const mutate = useCallback(async (action, value) => {
        setPendingId(value);
        setError('');
        try {
            await action(delegateId, value);
            await refresh();
        } catch (requestError) {
            setError(getApiError(requestError));
            throw requestError;
        } finally {
            setPendingId(null);
        }
    }, [delegateId, refresh]);

    const requestUniversity = useCallback(async (universityId) => {
        setPendingId(`university-${universityId}`);
        setError('');
        try {
            await delegateApi.requestUniversity(delegateId, universityId);
            await refresh();
        } catch (requestError) {
            setError(getApiError(requestError));
            throw requestError;
        } finally {
            setPendingId(null);
        }
    }, [delegateId, refresh]);

    return {
        participants,
        availableUsers,
        universities,
        allUniversities,
        universityRequests,
        loading,
        pendingId,
        error,
        assign: id => mutate(delegateApi.assign, id),
        reject: id => mutate(delegateApi.reject, id),
        requestUniversity,
        refresh,
    };
}
