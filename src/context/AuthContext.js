import React, { createContext, useState, useEffect, useContext } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('quiz_jwt_token');
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = (username, password) => {
    const role = (username.toLowerCase() === 'admin' && password === 'admin123') ? 'admin' : 'player';
    const data = { username, role, token: `mock-jwt-token-${Date.now()}` };
    setUser(data);
    localStorage.setItem('quiz_jwt_token', JSON.stringify(data));
    return role;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('quiz_jwt_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);