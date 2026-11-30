import { useCallback, useState } from 'react';

const STORAGE_KEY = 'vjimc_current_user';

function readUser() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        localStorage.removeItem(STORAGE_KEY);
        return null;
    }
}

export function useAuth() {
    const [currentUser, setCurrentUser] = useState(readUser);
    const login = useCallback((user) => {
        setCurrentUser(user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }, []);
    const logout = useCallback(() => {
        setCurrentUser(null);
        localStorage.removeItem(STORAGE_KEY);
    }, []);
    return { currentUser, login, logout };
}

export function hasRole(user, roles) {
    const role = user?.role?.toUpperCase();
    return Array.isArray(roles) ? roles.includes(role) : role === roles;
}
