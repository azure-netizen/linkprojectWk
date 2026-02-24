import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { setAuthData, getAuthData, clearAuthData } from '../utils/localStorage';
import type { AuthData } from '../utils/localStorage';

interface UseAuthReturn {
  login: (data: AuthData) => void;
  logout: () => void;
  isAuthenticated: boolean;
  authData: AuthData | null;
}

export const useAuth = (): UseAuthReturn => {
  const navigate = useNavigate();

  const isAuthenticated = !!getAuthData();
  const authData = getAuthData();

  const login = useCallback((data: AuthData) => {
    setAuthData(data);
  }, []);

  const logout = useCallback(() => {
    clearAuthData();
    navigate('/login');
  }, [navigate]);

  return {
    login,
    logout,
    isAuthenticated,
    authData,
  };
};