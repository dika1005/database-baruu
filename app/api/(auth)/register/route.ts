// app/api/register/route.ts

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
// 'cookie' library tidak perlu diimpor secara eksplisit untuk menyetel cookie di App Router,
// karena NextResponse.cookies sudah menanganinya. Namun, jika Anda perlu membaca cookie
// dari request, Anda bisa menggunakan req.cookies.get('nama-cookie').value atau library 'cookie'
// untuk parsing manual jika diperlukan (jarang di App Router).
import prisma from "../../../../lib/prisma"; // Sesuaikan path ini jika struktur folder berbeda

// Fungsi handler POST untuk rute register
export async function POST(request: NextRequest) {
  // Pastikan variabel lingkungan yang diperlukan sudah ada
  if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRES_IN) {
    console.error(
      "Error: JWT_SECRET or JWT_EXPIRES_IN is not defined in .env.local"
    );
    // Menggunakan NextResponse.json untuk respons error
    return NextResponse.json(
      { status: "error", message: "Server configuration error." },
      { status: 500 }
    );
  }

  const jwtSecret: string = process.env.JWT_SECRET!;
  const jwtExpiresIn: string = process.env.JWT_EXPIRES_IN!;
  // Contoh: '1d', '8h', '30m'

  try {
    // Ambil data dari request body.
    // Untuk App Router, request.json() adalah cara yang tepat untuk mendapatkan body JSON.
    const { name, email, password } = await request.json();

    // Validasi input dasar
    if (!email || !password) {
      return NextResponse.json(
        {
          status: "fail",
          message: "Email and password are required for registration.",
        },
        { status: 400 }
      );
    }

    // Hash password menggunakan bcryptjs. Salt round 12 direkomendasikan.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Buat pengguna baru di database menggunakan Prisma
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    // Buat JSON Web Token (JWT) untuk pengguna yang baru terdaftar
 const token = jwt.sign(
    { id: newUser.id }, // Payload
    jwtSecret,           // Secret atau Private Key
    // Perbaiki di sini: Gunakan type assertion yang lebih spesifik
    { expiresIn: jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
    // Buat objek NextResponse untuk respons
    const response = NextResponse.json(
      {
        status: "success",
        token,
        data: {
          // Hapus password dari objek pengguna sebelum mengirimkannya ke klien
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt,
          },
        },
      },
      { status: 201 }
    );

    // Setel cookie 'jwt' di header response menggunakan cookies API dari NextResponse
    // HttpOnly: true -> Cookie tidak dapat diakses oleh JavaScript sisi klien (keamanan XSS).
    // Secure: process.env.NODE_ENV === 'production' -> Hanya kirim cookie melalui HTTPS di produksi.
    // Path: '/' -> Cookie tersedia di seluruh domain aplikasi.
    // MaxAge: JWT_EXPIRES_IN diubah menjadi detik untuk maxAge (Next.js menangani konversi jika '1d').
    // SameSite: 'Lax' -> Membantu mitigasi CSRF.
    response.cookies.set("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: parseInt(jwtExpiresIn) * 24 * 60 * 60, // Asumsi JWT_EXPIRES_IN dalam hari ('1d')
      sameSite: "lax", // Pastikan lowercase 'lax' atau 'strict'
    });

    return response;
  } catch (error: unknown) {
    // Tangani error jika email sudah terdaftar (P2002 adalah kode error unique constraint Prisma)
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002" &&
      "meta" in error &&
      (error as { meta?: { target?: string[] } }).meta?.target?.includes(
        "email"
      )
    ) {
      return NextResponse.json(
        {
          status: "fail",
          message:
            "Email already registered. Please use a different email or login.",
        },
        { status: 409 }
      );
    }
    // Tangani error umum lainnya
    console.error("Error during registration:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Something went wrong during registration.",
        error:
          typeof error === "object" && error !== null && "message" in error
            ? (error as { message?: string }).message
            : String(error),
      },
      { status: 500 }
    );
  } finally {
    // Penting untuk memutuskan koneksi Prisma setelah request selesai
    await prisma.$disconnect();
  }
}
