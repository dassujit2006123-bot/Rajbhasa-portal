'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
    isAuthenticated: boolean;
    userRole: string | null;
    username: string | null;
    login: (role: string, user: string, token?: string) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [username, setUsername] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        // Load auth state from localStorage on mount
        const storedRole = localStorage.getItem('drdo-user-role');
        const storedUser = localStorage.getItem('drdo-username');
        const token = localStorage.getItem('drdo-auth-token');

        if (storedRole && storedUser) {
            setIsAuthenticated(true);
            setUserRole(storedRole);
            setUsername(storedUser);
        }
        setIsLoading(false);
    }, []);

    const login = (role: string, user: string, token?: string) => {
        localStorage.setItem('drdo-user-role', role);
        localStorage.setItem('drdo-username', user);
        if (token) {
            localStorage.setItem('drdo-auth-token', token);
        } else {
            localStorage.setItem('drdo-auth-token', 'mock-token-' + Date.now());
        }
        setIsAuthenticated(true);
        setUserRole(role);
        setUsername(user);
    };

    const logout = () => {
        localStorage.removeItem('drdo-user-role');
        localStorage.removeItem('drdo-username');
        localStorage.removeItem('drdo-auth-token');
        setIsAuthenticated(false);
        setUserRole(null);
        setUsername(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, userRole, username, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
