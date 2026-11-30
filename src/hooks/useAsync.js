import { useCallback, useEffect, useState } from 'react';
import { getApiError } from '../api/httpClient';

export function useAsync(loader, options = {}) {
    const { immediate = true } = options;
    const [data, setData] = useState(options.initialData);
    const [loading, setLoading] = useState(immediate);
    const [error, setError] = useState('');

    const execute = useCallback(async (...args) => {
        setLoading(true);
        setError('');
        try {
            const result = await loader(...args);
            setData(result);
            return result;
        } catch (requestError) {
            const message = getApiError(requestError);
            setError(message);
            throw requestError;
        } finally {
            setLoading(false);
        }
    }, [loader]);

    useEffect(() => {
        if (immediate) execute().catch(() => {});
    }, [execute, immediate]);

    return { data, setData, loading, error, execute, refresh: execute };
}
