import React from 'react';

function App() {
  return (
    <div className="w-screen h-screen flex items-center justify-center bg-black">
      <div className="bg-blue-400 bg-opacity-50 p-16 rounded-3xl shadow-2xl">
        <h1 className="text-yellow-200 text-6xl font-extrabold tracking-widest uppercase italic transform rotate-6">
          Weird Letter Style
        </h1>
        <p className="text-white text-lg mt-6 font-mono tracking-tight">
          Tailwind makes this text funky with transparency and crazy spacing!
        </p>
      </div>
    </div>
  );
}

export default App;
