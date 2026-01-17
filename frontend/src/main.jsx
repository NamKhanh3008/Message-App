// src/main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

// Pages
import Login from "./Login/LoginPage.jsx";
import AuthRedirect from "./Login/AuthRedirect.jsx";
import Dashboard from "./Pages/Dashboard.jsx"; // create this later

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <Routes>
        {/* Landing page shows login */}
        <Route path="/" element={<Login />} />

        {/* OAuth callback page */}
        <Route path="/login-success" element={<AuthRedirect />} />

        {/* Main app/dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  </StrictMode>
);
