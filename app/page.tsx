"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeForm, setActiveForm] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  // Meniru pengecekan cookie JWT saat halaman dimuat
  useEffect(() => {
    const checkAuthStatus = async () => {
      // Dalam aplikasi nyata, Anda akan membuat permintaan ke API untuk memvalidasi token JWT dari cookie
      // Untuk tujuan demo ini, kita hanya akan meniru prosesnya.
      try {
        // Misalnya, panggil API /api/auth/me yang memvalidasi token
        // const response = await fetch('/api/auth/me');
        // if (response.ok) {
        //   setIsLoggedIn(true);
        // }
      } catch (err) {
        console.error("Autentikasi gagal:", err);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuthStatus();
  }, []);

  interface AuthResponse {
    message?: string;
    [key: string]: unknown;
  }

  interface LoginBody {
    email: string;
    password: string;
  }

  interface RegisterBody extends LoginBody {
    name: string;
  }

  const handleAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const url = activeForm === 'login' ? '/api/login' : '/api/register';
    const body: LoginBody | RegisterBody = activeForm === 'login'
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data: AuthResponse = await response.json();

      if (response.ok) {
        setIsLoggedIn(true);
        // Di sini Anda bisa menyimpan token jika perlu, tapi cookie sudah ditangani oleh API
      } else {
        setError(data.message || 'Terjadi kesalahan. Silakan coba lagi.');
      }
    } catch (err) {
      setError('Tidak dapat terhubung ke server. Periksa koneksi Anda.');
    }
  };

  const handleLogout = async () => {
    // Tentu saja Anda perlu membuat endpoint logout yang menghapus cookie 'jwt'
    // Contoh implementasi di sini hanya akan mengubah state lokal
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-gray-900 dark:text-gray-100">Memuat...</div>
      </div>
    );
  }

  // Tampilan halaman login dan register
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-3xl p-8 md:p-12 w-full max-w-md space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-gray-100">
            {activeForm === 'login' ? 'Masuk' : 'Daftar'}
          </h2>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          <form onSubmit={handleAuth} className="space-y-4">
            {activeForm === 'register' && (
              <div>
                <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">Nama</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-gray-200 dark:bg-gray-700 border-transparent focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="Masukkan nama Anda"
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-gray-200 dark:bg-gray-700 border-transparent focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Masukkan email Anda"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-gray-200 dark:bg-gray-700 border-transparent focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Masukkan password Anda"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition-all duration-300 shadow-lg transform hover:scale-105"
            >
              {activeForm === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            {activeForm === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            <button
              onClick={() => setActiveForm(activeForm === 'login' ? 'register' : 'login')}
              className="text-blue-600 hover:underline font-semibold"
            >
              {activeForm === 'login' ? 'Daftar di sini' : 'Masuk di sini'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Tampilan halaman portofolio
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
      
      {/* Tombol Logout */}
      <button
        onClick={handleLogout}
        className="absolute top-4 right-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full transition-colors duration-300"
      >
        Keluar
      </button>

      {/* Kontainer Portofolio */}
      <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-3xl p-8 md:p-12 max-w-3xl w-full text-center space-y-8 animate-fade-in transition-all duration-700 border-b-4 border-blue-500 dark:border-blue-400">
        
        {/* Header Profil */}
        <div className="flex flex-col items-center">
          <div className="relative w-40 h-40 transform transition-transform duration-500 hover:scale-110">
              <Image
                src="https://placehold.co/160x160/e5e7eb/4b5563?text=DK"
                alt="Dika Ramadani"
                width={160}
                height={160}
                className="w-full h-full object-cover"
                priority
              />
              
            </div>
          </div>
        </div>
        <h1 className="mt-4 text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 leading-tight animate-slide-in">
          Dika Ramadani
        </h1>
        <p className="text-lg md:text-xl font-medium text-gray-700 dark:text-gray-300 animate-slide-in animation-delay-100">
          Full-Stack Developer | UI/UX Designer
        </p>

        {/* Bagian Tentang Saya */}
        <div className="text-left space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Tentang Saya</h2>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Halo, saya Dika Ramadani, seorang profesional di bidang pengembangan web dengan pengalaman dalam membangun aplikasi yang responsif dan user-friendly. Saya memiliki keahlian dalam React, Next.js, Tailwind CSS, dan desain antarmuka pengguna yang modern. Saya bersemangat untuk menciptakan solusi digital yang efisien dan memberikan pengalaman terbaik bagi pengguna.
          </p>
        </div>

        {/* Bagian Keahlian */}
        <div className="text-left space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Keahlian</h2>
          <div className="flex flex-wrap gap-3">
            <span className="badge">React</span>
            <span className="badge">Next.js</span>
            <span className="badge">TypeScript</span>
            <span className="badge">Tailwind CSS</span>
            <span className="badge">Node.js</span>
            <span className="badge">Database (Prisma, PostgreSQL)</span>
            <span className="badge">UI/UX Design</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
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
      
      {/* Footer */}
      <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        © 2024 Dika Ramadani. Dibuat dengan ❤
      </footer>

      {/* Tailwind CSS keyframes and custom styles */}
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

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slideIn 0.8s ease-out forwards;
        }
        .badge {
          @apply px-4 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm font-semibold rounded-full;
        }
      `}</style>
    </div>
  );
};

export default App;
