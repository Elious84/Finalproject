import { useState, useEffect } from 'react';
import httpService from '../services/httpService';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        // Reduce console noise in production
        if (process.env.NODE_ENV === 'development') {
          console.log('Auth check - token:', !!token, 'userData:', !!userData);
        }

        if (token && userData) {
          try {
            const parsedUser = JSON.parse(userData);
            setIsAuthenticated(true);
            setUser(parsedUser);
            if (process.env.NODE_ENV === 'development') {
              console.log('User authenticated:', parsedUser);
              console.log('User firstname from localStorage:', parsedUser.firstname);
            }
          } catch (parseError) {
            console.error('Error parsing user data:', parseError);
            // Clear corrupted data
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setIsAuthenticated(false);
            setUser(null);
          }
        } else {
          setIsAuthenticated(false);
          setUser(null);
          if (process.env.NODE_ENV === 'development') {
            console.log('User not authenticated');
          }
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'user') {
        checkAuthStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const logout = async () => {
    try {
      if (localStorage.getItem('token')) await httpService.post('/api/logout');
    } catch (error) {
      if (error.status !== 401) console.warn('Could not confirm server logout.');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new StorageEvent('storage', { key: 'token' }));
    }
  };

  return {
    isAuthenticated,
    user,
    loading,
    logout
  };
};
