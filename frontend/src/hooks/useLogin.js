export function useLogin() {
  const API_BASE = 'http://127.0.0.1:5000';
  const loginWithGoogle = () => {
    window.location.href = `${API_BASE}/api/auth/login`;
  };

  return {
    loginWithGoogle,
  };
}
