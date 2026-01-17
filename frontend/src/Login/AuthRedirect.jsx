import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const AuthRedirect = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      localStorage.setItem("authToken", token); // save JWT
      navigate("/dashboard"); // go to dashboard
    } else {
      console.error("No token found in URL");
      navigate("/");
    }
  }, [navigate, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-green-400 mb-4">Logging you in...</h1>
        <p className="text-gray-400">Please wait...</p>
      </div>
    </div>
  );
};

export default AuthRedirect;
