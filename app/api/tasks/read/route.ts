// app/api/tasks/list/route.ts

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma'; // Sesuaikan path ini (4 level ke atas dari list)

// GET: Mengambil semua tugas untuk pengguna yang terautentikasi
export async function GET(request: NextRequest) {
  try {
    // Dapatkan userId dari header kustom
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized: User ID not found in request headers.' }, { status: 401 });
    }

    // Ambil semua tugas yang dimiliki oleh pengguna ini
    const tasks = await prisma.task.findMany({
      where: { userId: parseInt(userId) },
      orderBy: { createdAt: 'desc' }, // Urutkan berdasarkan waktu pembuatan terbaru
    });

    return NextResponse.json({ status: 'success', data: tasks }, { status: 200 });

  } catch (error: unknown) {
    console.error('Error fetching tasks:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ message: 'Something went wrong while fetching tasks.', error: errorMessage }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
