import React from "react";
import { useLogin } from "../hooks/useLogin";

// Google Logo SVG Component
const GoogleIcon = () => (
  <svg
    className="w-5 h-5 mr-3 bg-white rounded-full p-0.5 text-[#4A90E2]"
    viewBox="0 0 24 24"
  >
    <path
      fill="currentColor"
      d="M21.35 11.1h-9.17v2.98h5.24c-.27 1.67-1.4 3.08-3 4.13l-.02.13 4.35 3.37.3.03c2.69-2.49 4.24-6.16 4.24-10.64 0-1.07-.12-1.98-.32-2.78l-.62-.22z"
    />
    <path
      fill="currentColor"
      d="M12.18 21c2.56 0 4.71-.85 6.27-2.29l-2.97-2.29c-.85.58-1.94.92-3.3.92-2.55 0-4.71-1.72-5.48-4.04l-.13.01-4.52 3.5-.06.13C4.1 19.33 7.82 21 12.18 21z"
    />
    <path
      fill="currentColor"
      d="M6.7 13.3c-.19-.58-.3-1.2-.3-1.85s.11-1.27.3-1.85l-.01-.15-4.55-3.53-.13.07C1.22 7.74.8 9.8.8 12c0 2.2.42 4.26 1.25 5.95l4.65-3.65z"
    />
    <path
      fill="currentColor"
      d="M12.18 5.4c1.39 0 2.64.48 3.63 1.42l2.72-2.72C16.89 2.54 14.73 1.6 12.18 1.6 7.82 1.6 4.1 3.27 2.05 7.1l4.54 3.52c.77-2.32 2.93-4.04 5.48-4.04z"
    />
  </svg>
);

export default function Login() {
  const { loginWithGoogle } = useLogin();
console.log("API_BASE:", import.meta.env.VITE_API_BASE_URL);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9F9]">
      <div className="bg-white p-10 rounded-2xl shadow-xl w-96 text-center">
        <h1 className="text-3xl font-semibold text-[#333333] mb-2">
          Carpe DM
        </h1>
        <p className="text-[#666666] mb-8 text-sm">
          Honest conversations, no pressure.
        </p>

        <button
          onClick={loginWithGoogle}
          className="w-full flex items-center justify-center bg-[#4A90E2] hover:bg-[#357ABD] text-white font-medium py-3 px-4 rounded-lg transition shadow-md hover:shadow-lg"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <div className="mt-6 text-xs text-[#666666]">
          Private by design · Messages can disappear
        </div>
      </div>
    </div>
  );
}
