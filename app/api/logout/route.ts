// app/api/logout/route.ts

import { NextRequest, NextResponse } from 'next/server';

// Fungsi handler POST untuk rute logout
export async function POST(request: NextRequest) {
  try {
    // Buat objek NextResponse untuk respons yang sukses
    const response = NextResponse.json({ status: 'success', message: 'Logged out successfully' }, { status: 200 });

    // Hapus cookie 'jwt' dengan mengatur nilainya menjadi kosong dan waktu kedaluwarsa ke 0.
    // Mengatur maxAge ke 0 (atau ke tanggal di masa lalu) adalah cara standar untuk menghapus cookie.
    response.cookies.set('jwt', '', {
      httpOnly: true, // Tetap setel httpOnly untuk keamanan, meskipun isinya kosong
      secure: process.env.NODE_ENV === 'production', // Hanya melalui HTTPS di produksi
      path: '/',      // Pastikan cookie dihapus di seluruh domain
      maxAge: 0,      // Mengatur maxAge ke 0 akan segera menghapus cookie
      sameSite: 'lax', // Melindungi dari CSRF
    });

    return response;

  } catch (error: unknown) {
    // Tangani error umum yang mungkin terjadi selama proses logout (jarang terjadi di sini)
    console.error('Error during logout:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Something went wrong during logout.',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
