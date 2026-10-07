import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as auth from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(auth.hasToken());

  useEffect(() => {
    if (!auth.hasToken()) return;
    auth.me().then(setUser).catch(auth.clearToken).finally(() => setLoading(false));
  }, []);

  const finish = useCallback((data) => {
    auth.saveToken(data.access_token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback((email, password) => auth.login(email, password).then(finish), [finish]);
  const register = useCallback((payload) => auth.register(payload).then(finish), [finish]);
  const logout = useCallback(() => {
    auth.clearToken();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
