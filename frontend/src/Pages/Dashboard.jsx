// src/Dashboard/Dashboard.jsx
import React from "react";

export default function Dashboard() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">Dashboard</h1>
      <p className="text-gray-600 text-lg">
        Welcome! This is your dashboard placeholder.
      </p>
      <div className="mt-6 p-6 bg-white rounded-xl shadow-lg w-96 text-center">
        <p className="text-gray-500">More features coming soon...</p>
      </div>
    </div>
  );
}
