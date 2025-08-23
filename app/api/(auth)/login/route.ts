// app/api/login/route.ts

import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../../../lib/prisma'; // Sesuaikan path ini jika struktur folder berbeda

// Fungsi handler POST untuk rute login
export async function POST(request: NextRequest) {
  // Pastikan variabel lingkungan yang diperlukan sudah ada
  if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRES_IN) {
    console.error("Error: JWT_SECRET or JWT_EXPIRES_IN is not defined in .env.local");
    return NextResponse.json({ status: 'error', message: 'Server configuration error.' }, { status: 500 });
  }

  const jwtSecret: string = process.env.JWT_SECRET;
  const jwtExpiresIn: string = process.env.JWT_EXPIRES_IN;

  try {
    // Ambil data email dan password dari request body
    const { email, password } = await request.json();

    // 1. Validasi input dasar: cek apakah email dan password diberikan
    if (!email || !password) {
      return NextResponse.json({
        status: 'fail',
        message: 'Please provide email and password!',
      }, { status: 400 });
    }

    // 2. Cek apakah pengguna ada di database berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Jika pengguna tidak ditemukan ATAU password yang diberikan tidak cocok dengan hash yang tersimpan
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({
        status: 'fail',
        message: 'Incorrect email or password',
      }, { status: 401 });
    }

    // 3. Jika email dan password benar, buat JSON Web Token (JWT)
    const token = jwt.sign(
      { id: user.id }, // Payload token (misalnya, ID pengguna)
      jwtSecret,       // Secret key untuk menandatangani token
      // Perbaiki di sini: Gunakan type assertion yang lebih spesifik
      { expiresIn: jwtExpiresIn as jwt.SignOptions['expiresIn'] } // Opsi masa berlaku token
    );

    // Buat objek NextResponse untuk respons yang sukses
    const response = NextResponse.json({
      status: 'success',
      token,
      data: {
        // Hapus password dari objek pengguna sebelum mengirimkannya ke klien untuk keamanan
        user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt, updatedAt: user.updatedAt },
      },
    }, { status: 200 });

    // Setel cookie 'jwt' di header response
    // MaxAge: JWT_EXPIRES_IN diubah menjadi detik (asumsi '1d' = 1 hari)
    response.cookies.set('jwt', token, {
      httpOnly: true, // Tidak dapat diakses oleh JavaScript klien (keamanan XSS)
      secure: process.env.NODE_ENV === 'production', // Hanya melalui HTTPS di produksi
      path: '/',      // Tersedia di seluruh domain
      maxAge: parseInt(jwtExpiresIn) * 24 * 60 * 60, // Misal: 1 hari = 86400 detik
      sameSite: 'lax', // Melindungi dari CSRF
    });

    return response;

  } catch (error: unknown) {
    // Tangani error umum yang mungkin terjadi selama proses login
    console.error('Error during login:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Something went wrong during login.',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  } finally {
    // Pastikan koneksi Prisma diputuskan setelah request selesai
    await prisma.$disconnect();
  }
}
