import React, { createContext, useContext, useEffect, useState } from "react";
import { loginApi, yoApi, logoutApi } from "../api/api.js";

const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const { data } = await yoApi();
                setUser(data.me || null);
            } catch {
                setUser(null);
            } finally {
                setCargando(false);
            }
        })();
    }, []);

    const login = async (username, password) => {
        const { data } = await loginApi(username, password);
        localStorage.setItem('user', JSON.stringify(data.me))
        setUser(data.me);
    };

    const logout = async () => {
        localStorage.removeItem('user')
        await logoutApi();
        setUser(null);
    };

    return (
        <AuthCtx.Provider value={{ user, cargando, login, logout }}>
            {children}
        </AuthCtx.Provider>
    );
}
