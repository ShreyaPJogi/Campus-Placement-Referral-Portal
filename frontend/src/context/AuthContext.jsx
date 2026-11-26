import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem('token');
      setUser(null);
      setSessionError('');
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }

    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((error) => {
        if (error.status === 401 || error.status === 403) localStorage.removeItem('token');
        else setSessionError(error.message || 'Could not verify your session.');
        setUser(null);
      })
      .finally(() => setLoading(false));

    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setSessionError('');
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setSessionError('');
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('token', data.token);
    setSessionError('');
    setUser(data.user);
    return data.user;
  }

  return (
    <AuthContext.Provider value={{ user, loading, sessionError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
