import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [currentScreen, setCurrentScreen] = useState(token ? 'dashboard' : 'login');

  const login = (userData, userToken) => {
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
    setCurrentScreen('dashboard');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setCurrentScreen('login');
  };

  const navigateTo = (screen) => {
    setCurrentScreen(screen);
  };

  return (
    <AuthContext.Provider value={{ token, user, currentScreen, login, logout, navigateTo }}>
      {children}
    </AuthContext.Provider>
  );
};