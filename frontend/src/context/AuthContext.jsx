
import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem('tradenest_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem('tradenest_user');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getSavedUser);

  const [token, setToken] = useState(() =>
    localStorage.getItem('tradenest_token')
  );

  const saveSession = (token, user) => {
    localStorage.setItem('tradenest_token', token);
    localStorage.setItem('tradenest_user', JSON.stringify(user));

    setToken(token);
    setUser(user);
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    });

    const { token, user } = response.data;

    saveSession(token, user);

    return user;
  };

  const register = async (fullName, email, password) => {
    const response = await api.post('/auth/register', {
      fullName,
      email,
      password,
    });

    const { token, user } = response.data;

    saveSession(token, user);

    return user;
  };

  const refreshUser = async () => {
    const response = await api.get('/auth/profile');

    const updatedUser = response.data.user;

    setUser(updatedUser);
    localStorage.setItem('tradenest_user', JSON.stringify(updatedUser));

    return updatedUser;
  };

  const logout = () => {
    localStorage.removeItem('tradenest_token');
    localStorage.removeItem('tradenest_user');

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
