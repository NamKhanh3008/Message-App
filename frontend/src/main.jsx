// src/main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

// Pages
import Login from "./Login/LoginPage.jsx";
import AuthRedirect from "./Login/AuthRedirect.jsx";
import Chats from "./pages/Chats.jsx";

// Context
import { ChatProvider } from "./context/ChatContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login-success" element={<AuthRedirect />} />

        {/* Protected app */}
        <Route
          path="/dashboard"
          element={
            <ChatProvider>
              <Chats />
            </ChatProvider>
          }
        />
      </Routes>
    </Router>
  </StrictMode>
);
