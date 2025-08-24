// app/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface UserPayload {
  id: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
}

const decodeJwtPayload = (token: string): UserPayload | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payloadBase64 = parts[1];
    const decodedPayload = atob(
      payloadBase64.replace(/-/g, "+").replace(/_/g, "/")
    );
    return JSON.parse(decodedPayload);
  } catch {
    return null;
  }
};

const HomePage = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
        setTheme("light");
      }
    }

    const fetchUserData = async () => {
      try {
        const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
          const [name, value] = cookie.split("=");
          acc[name] = value;
          return acc;
        }, {} as Record<string, string>);

        const token = cookies["jwt"];
        if (token) {
          const decoded = decodeJwtPayload(token);
          if (decoded && decoded.id) {
            const mockUsers: UserData[] = [
              {
                id: "some-user-id-from-jwt",
                name: "Pengguna Mock",
                email: "mock@example.com",
              },
              {
                id: decoded.id,
                name: "Pengguna Test",
                email: "test@example.com",
              },
            ];
            const currentUser = mockUsers.find(
              (user) => user.id === decoded.id
            );
            setUserName(
              currentUser ? currentUser.name : "Pengguna Tidak Dikenal"
            );
          }
        }
      } catch {
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const htmlElement = document.documentElement;
      if (theme === "dark") {
        htmlElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        htmlElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    <div
      className={`flex flex-col items-center min-h-screen text-center p-4  transition-colors duration-300 
      ${
        theme === "dark"
          ? "bg-gray-900 text-gray-50"
          : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Nama User di bawah Navbar */}
      <div className="mt- text-lg font-medium">
        {loading ? (
          <span className="text-gray-400">Memuat...</span>
        ) : userName ? (
          <span>
            Halo, <span className="text-blue-400">{userName}</span>!
          </span>
        ) : (
          <span>Halo, Tamu!</span>
        )}
      </div>

      {/* Konten utama */}
      <div className="flex flex-col items-center justify-center flex-grow mx-4">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4 animate-fade-in">
          Selamat Datang di <span className="text-blue-500">BARUDB</span>
        </h1>
        <p className="text-lg md:text-xl max-w-2xl mb-8 animate-fade-in delay-200">
          Aplikasi manajemen tugas sederhana. Anda bisa mengelola daftar tugas
          dan berinteraksi dengan API yang sudah dibuat di backend.
        </p>

        <Link
          href="/tasks"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105 animate-fade-in delay-400"
        >
          Lihat Daftar Tugas
        </Link>
      </div>

      {/* Tombol Toggle Tema di kanan bawah */}
      <button
        onClick={toggleTheme}
        className="fixed bottom-8 right-8 p-3 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300
  dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600
  bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-lg"
      >
        {theme === "dark" ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.325 3.325l-.707.707M6.707 6.707l-.707-.707m12.728 0l-.707.707M6.707 17.293l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9 9 0 008.354-5.646z"
            />
          </svg>
        )}
      </button>
    </div>
  );
};

export default HomePage;
