export function useLogin() {
  // Get backend URL - prefer VITE_BACKEND_URL, fallback to VITE_API_BASE_URL without /api, or default
  const backendUrl = import.meta.env.VITE_BACKEND_URL 
    || import.meta.env.VITE_API_BASE_URL?.replace('/api', '') 
    || 'http://localhost:5000';
  
  const loginWithGoogle = () => {
    window.location.href = `${backendUrl}/api/auth/login`;
  };

  return {
    loginWithGoogle,
  };
}
