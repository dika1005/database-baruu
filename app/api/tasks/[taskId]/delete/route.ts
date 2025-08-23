// app/api/tasks/[taskId]/delete/route.ts

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../../lib/prisma'; // Sesuaikan path ini!

interface Params {
  taskId: string; // ID tugas dari URL
}

// DELETE: Menghapus tugas berdasarkan ID
export async function DELETE(request: NextRequest, { params }: { params: Params }) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized: User ID not found in request headers.' }, { status: 401 });
    }

    // Perbaikan di sini: Await params untuk memastikan sudah di-resolve
    const resolvedParams = await Promise.resolve(params);
    const taskId = parseInt(resolvedParams.taskId); // Dapatkan ID tugas dari URL

    // Verifikasi bahwa tugas adalah milik pengguna yang sedang login sebelum menghapus
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: parseInt(userId),
      },
    });

    if (!existingTask) {
      return NextResponse.json({ message: 'Task not found or you do not have permission to delete it.' }, { status: 404 });
    }

    // Hapus tugas
    await prisma.task.delete({
      where: { id: taskId },
    });

    return NextResponse.json({ status: 'success', message: 'Task deleted successfully.' }, { status: 200 });

  } catch (error: unknown) {
    console.error('Error deleting task:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ message: 'Something went wrong while deleting the task.', error: errorMessage }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
