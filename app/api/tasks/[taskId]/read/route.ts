// app/api/tasks/[taskId]/view/route.ts (atau read/route.ts)

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../../lib/prisma'; // Sesuaikan path ini!

// Antarmuka untuk parameter rute dinamis
interface Params {
  taskId: string; // ID tugas dari URL
}

// GET: Melihat detail satu tugas berdasarkan ID
export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized: User ID not found in request headers.' }, { status: 401 });
    }

    // Perbaikan di sini: Await params untuk memastikan sudah di-resolve
    // Meskipun 'params' biasanya objek sinkron, error Next.js menginstruksikan untuk ini.
    const resolvedParams = await Promise.resolve(params); // Memaksa 'await' pada objek params
    const taskId = parseInt(resolvedParams.taskId);      // Akses properti setelah di-await

    // Cari tugas, pastikan itu milik pengguna yang sedang login
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: parseInt(userId),
      },
    });

    if (!task) {
      return NextResponse.json({ message: 'Task not found or you do not have permission to view it.' }, { status: 404 });
    }

    return NextResponse.json({ status: 'success', data: task }, { status: 200 });

  } catch (error: unknown) {
    console.error('Error fetching single task:', error);
    return NextResponse.json({
      message: 'Something went wrong while fetching the task.',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
