// app/components/Navbar.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface UserPayload {
  id: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
}

// Helper function untuk mendekode payload JWT di sisi klien
const decodeJwtPayload = (token: string): UserPayload | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.error('Format JWT tidak valid:', token);
      return null;
    }
    const payloadBase64 = parts[1];
    const decodedPayload = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('Gagal mendekode token JWT:', error);
    return null;
  }
};

const Navbar = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const cookies = document.cookie.split('; ').reduce((acc, cookie) => {
          const [name, value] = cookie.split('=');
          acc[name] = value;
          return acc;
        }, {} as Record<string, string>);

        const token = cookies['jwt'];

        if (token) {
          const decoded = decodeJwtPayload(token);

          if (decoded && decoded.id) {
            // --- Data Mock untuk Pengujian ---
            const mockUsers: UserData[] = [
              { id: 'some-user-id-from-jwt', name: 'Pengguna Mock', email: 'mock@example.com' },
              { id: decoded.id, name: 'Pengguna Test', email: 'test@example.com' },
            ];
            const currentUser = mockUsers.find(user => user.id === decoded.id);
            if (currentUser) {
              setUserName(currentUser.name);
            } else {
              setUserName('Pengguna Tidak Dikenal');
            }
          }
        }
      } catch (error) {
        console.error('Error saat mengambil data pengguna di Navbar:', error);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    setLoadingUser(true);
    try {
      const response = await fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setUserName(null);
        router.push('/auth/login');
      } else {
        console.error('Gagal logout:', await response.json());
        // Perbaikan: Menggunakan window.alert sebagai pengganti alert()
        if (typeof window !== 'undefined') {
          window.alert('Gagal logout. Silakan coba lagi.');
        }
      }
    } catch (error) {
      console.error('Error saat logout:', error);
      // Perbaikan: Menggunakan window.alert sebagai pengganti alert()
      if (typeof window !== 'undefined') {
        window.alert('Terjadi kesalahan saat logout.');
      }
    } finally {
      setLoadingUser(false);
    }
  };

  return (
    <nav className="bg-gray-800 dark:bg-gray-900 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-blue-400 hover:text-blue-300">
          BARUDB
        </Link>
        <div className="flex items-center space-x-4">
          <Link href="/" className="hover:text-blue-300">
            Home
          </Link>
          <Link href="/tasks" className="hover:text-blue-300">
            Tasks
          </Link>

          {loadingUser ? (
            <span className="text-gray-400">Memuat...</span>
          ) : userName ? (
            <>
              <span className="text-lg font-medium">Halo, <span className="text-blue-400">{userName}</span>!</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-md transition duration-300 ease-in-out"
                disabled={loadingUser}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:text-blue-300">
                Login
              </Link>
              <Link href="/auth/register" className="hover:text-blue-300">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
