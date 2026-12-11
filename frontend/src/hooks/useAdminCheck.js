import { useAuth } from './useAuth';

/**
 * Custom hook to check if the current user is an admin
 * @returns {boolean} true if user is authenticated and has admin role
 */
export const useAdminCheck = () => {
  const { isAuthenticated, user } = useAuth();
  
  return isAuthenticated && user?.role === 'admin';
};

export default useAdminCheck;
