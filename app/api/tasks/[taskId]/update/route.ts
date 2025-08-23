// app/api/tasks/[taskId]/update/route.ts

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../../lib/prisma'; // Sesuaikan path ini!

interface Params {
  taskId: string; // ID tugas dari URL
}

// PUT: Memperbarui tugas berdasarkan ID
export async function PUT(request: NextRequest, { params }: { params: Params }) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized: User ID not found in request headers.' }, { status: 401 });
    }

    // Perbaikan di sini: Await params untuk memastikan sudah di-resolve
    const resolvedParams = await Promise.resolve(params);
    const taskId = parseInt(resolvedParams.taskId); // Dapatkan ID tugas dari URL

    const { title, description, completed } = await request.json();

    // Verifikasi bahwa tugas adalah milik pengguna yang sedang login
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: parseInt(userId),
      },
    });

    if (!existingTask) {
      return NextResponse.json({ message: 'Task not found or you do not have permission to update it.' }, { status: 404 });
    }

    // Perbarui tugas
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: title ?? existingTask.title, // Gunakan nilai baru jika disediakan, jika tidak gunakan yang lama
        description: description ?? existingTask.description,
        completed: completed ?? existingTask.completed,
      },
    });

    return NextResponse.json({ status: 'success', data: updatedTask }, { status: 200 });

  } catch (error: unknown) {
    console.error('Error updating task:', error);
    const errorMessage = typeof error === 'object' && error !== null && 'message' in error
      ? (error as { message: string }).message
      : 'Unknown error';
    return NextResponse.json({ message: 'Something went wrong while updating the task.', error: errorMessage }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
