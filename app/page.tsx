"use client";

import React from 'react';

const App = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900 text-gray-900 dark:text-gray-100 font-sans flex flex-col items-center justify-center p-4">
      
      {/* Container utama dengan efek animasi */}
      <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-3xl p-8 md:p-12 max-w-3xl w-full text-center space-y-8 animate-fade-in transition-all duration-700">
        
        {/* Foto Profil dengan efek bayangan dan transisi */}
        <div className="relative w-40 h-40 mx-auto transform transition-transform duration-500 hover:scale-110">
          <div className="w-full h-full bg-blue-500 dark:bg-blue-400 rounded-full absolute top-0 left-0 animate-pulse-light opacity-50"></div>
          <div className="w-full h-full overflow-hidden rounded-full border-4 border-white dark:border-gray-800 shadow-lg relative z-10">
            <img 
              src="https://placehold.co/160x160/e5e7eb/4b5563?text=DK" 
              alt="Dika Ramadani" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Nama dan Judul dengan animasi teks */}
        <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 animate-slide-in leading-tight">
          Dika Ramadani
        </h1>
        <p className="text-xl md:text-2xl font-medium text-gray-700 dark:text-gray-300 animate-slide-in animation-delay-100">
          Pengembang Web & Desainer UI/UX
        </p>

        {/* Deskripsi Singkat */}
        <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl mx-auto animate-fade-in animation-delay-200">
          Halo! Saya Dika Ramadani, seorang pengembang web yang bersemangat dengan fokus pada pembuatan aplikasi yang fungsional dan estetis. Saya memiliki keahlian dalam React, Tailwind CSS, dan desain antarmuka pengguna yang intuitif.
        </p>

        {/* Tombol Aksi dengan efek hover */}
        <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8 animate-fade-in animation-delay-300">
          <a
            href="mailto:dika.ramadani@example.com"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full transition-all duration-300 shadow-lg transform hover:scale-105 hover:shadow-xl"
          >
            Hubungi Saya
          </a>
          <a
            href="https://github.com/dikarama"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-bold rounded-full transition-all duration-300 hover:bg-blue-100 dark:hover:bg-gray-700 shadow-lg transform hover:scale-105"
          >
            Lihat GitHub
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400 animate-fade-in animation-delay-400">
        © 2024 Dika Ramadani. Dibuat dengan ❤
      </footer>

      {/* Tailwind CSS keyframes for animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
        .animation-delay-100 { animation-delay: 0.1s; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-300 { animation-delay: 0.3s; }
        .animation-delay-400 { animation-delay: 0.4s; }

        @keyframes pulse-light {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
        .animate-pulse-light {
          animation: pulse-light 2s infinite cubic-bezier(0.4, 0, 0.6, 1);
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slideIn 0.8s ease-out forwards;
        }
        .animation-delay-100 { animation-delay: 0.1s; }
      `}</style>
    </div>
  );
};

export default App;
