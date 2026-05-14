import React, { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const login = async (email, password, role) => {
        const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        const response = await fetch(`${API_BASE}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const result = await response.json();

        if (result.error) {
            throw new Error(result.message || 'Login failed');
        }

        // Normalize the user object — backend returns PascalCase fields
        const raw = result.data.user;
        const userData = {
            ...raw,
            // Friendly aliases used throughout the UI
            name: raw.UserName ?? raw.name ?? 'User',
            email: raw.EmailAddress ?? raw.email ?? email,
            token: result.data.token,
            role: role || raw.role || 'user'  // Ensure role is preserved
        };

        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return userData;   // caller uses this to navigate based on role
    };

    const signup = async (name, email, password) => {
        const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                UserName: name, 
                EmailAddress: email, 
                Password: password,
                MobileNo: "",
                ProfileImage: ""
            })
        });
        const result = await response.json();

        if (result.error) {
            throw new Error(result.message || 'Signup failed');
        }

        // Auto login after signup
        return await login(email, password, 'user');
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    // Restore session from localStorage on page load
    React.useEffect(() => {
        const stored = localStorage.getItem('user');
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch { localStorage.removeItem('user'); }
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

AuthProvider.propTypes = { children: PropTypes.node.isRequired };
export const useAuth = () => useContext(AuthContext);
