  // middleware.ts (di root proyek Anda)

  import { NextResponse } from 'next/server';
  import type { NextRequest } from 'next/server';
  import { jwtVerify, importJWK } from 'jose'; // <--- Perubahan di sini: Impor dari 'jose'

  // Definisikan antarmuka untuk payload JWT agar TypeScript dapat memahaminya
  interface JwtPayload {
    id: number;
    iat: number;
    exp: number;
  }

  // Fungsi middleware utama yang akan dijalankan pada setiap request yang cocok dengan 'matcher'
  export async function middleware(request: NextRequest) {
    // Ambil secret JWT dari variabel lingkungan.
    const jwtSecret = process.env.JWT_SECRET;

    // Periksa apakah JWT_SECRET terdefinisi.
    if (!jwtSecret) {
      console.error("JWT_SECRET is not defined in .env.local");
      return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
    }

    // Dapatkan token JWT dari cookie yang dikirimkan oleh browser
    const token = request.cookies.get('jwt')?.value;

    // Jika tidak ada token JWT dalam cookie, pengguna tidak terotentikasi.
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
      // Kunci rahasia untuk jose harus dalam format ArrayBuffer atau Uint8Array.
      // JWT_SECRET dari .env biasanya string, jadi kita perlu mengonversinya.
      // Penting: Gunakan TextEncoder untuk mengonversi secret string ke Uint8Array.
      const secretKey = new TextEncoder().encode(jwtSecret);

      // Verifikasi token JWT menggunakan jose.jwtVerify.
      // Jika token tidak valid atau sudah kadaluarsa, ini akan melempar error.
      const { payload } = await jwtVerify(token, secretKey, {
        algorithms: ['HS256'], // Sesuaikan dengan algoritma yang Anda gunakan saat sign (biasanya HS256)
      });

      // Periksa apakah payload memiliki properti 'id' yang diharapkan
      if (!payload.id) {
          throw new Error("Invalid JWT payload: Missing user ID.");
      }

      // Jika verifikasi berhasil, kita perlu meneruskan ID pengguna ke API route.
      const requestHeaders = new Headers(request.headers);
      // Atur header kustom 'x-user-id' dengan ID pengguna yang terverifikasi.
      requestHeaders.set('x-user-id', ((payload as unknown) as JwtPayload).id.toString()); // Gunakan type assertion untuk payload

      // Lanjutkan request ke API route yang dituju, dengan header yang sudah diubah.
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });

    } catch (error) {
      // Jika verifikasi token gagal (misalnya, token tidak valid atau kadaluarsa),
      // log error dan kembalikan respons Unauthorized (401).
      console.error("JWT verification failed:", error);
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
  }

  // Konfigurasi matcher untuk menentukan rute mana yang akan dilindungi oleh middleware ini.
  export const config = {
    matcher: [
      '/api/tasks/:path*',
    ],
  };
