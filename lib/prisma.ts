// lib/prisma.ts

// Perbaiki jalur impor PrismaClient agar sesuai dengan output path di schema.prisma Anda.
// Jika output di schema.prisma adalah '../app/generated/prisma', dan lib/prisma.ts ada di folder 'lib' di root,
// maka jalur relatifnya ke 'app/generated/prisma' adalah '../app/generated/prisma'.
import { PrismaClient } from '../app/generated/prisma'; // <--- Perubahan di sini!

// Deklarasi global untuk memastikan instance PrismaClient tunggal di pengembangan (hot-reloading)
declare global {
  var prisma: PrismaClient | undefined;
}

let prisma: PrismaClient;

// Di lingkungan produksi, selalu buat instance PrismaClient baru.
if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // Di lingkungan pengembangan, gunakan instance global yang sudah ada (jika ada)
  // atau buat yang baru dan simpan di `global` object.
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

export default prisma;
