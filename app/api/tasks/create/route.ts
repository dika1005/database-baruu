// app/api/tasks/create/route.ts

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma'; // Sesuaikan path ini (4 level ke atas dari create)

// POST: Membuat tugas baru
export async function POST(request: NextRequest) {
  try {
    // Dapatkan userId dari header kustom yang disetel oleh middleware otentikasi
    const userId = request.headers.get('x-user-id');

    // Jika middleware gagal menyetel userId (meskipun seharusnya tidak jika melewati middleware)
    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized: User ID not found in request headers.' }, { status: 401 });
    }

    const { title, description } = await request.json();

    // Validasi input
    if (!title) {
      return NextResponse.json({ message: 'Title is required to create a task.' }, { status: 400 });
    }

    // Buat tugas baru yang terhubung dengan pengguna yang terautentikasi
    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        userId: parseInt(userId), // Pastikan userId adalah integer
      },
    });

    return NextResponse.json({ status: 'success', data: newTask }, { status: 201 });

  } catch (error: unknown) {
    console.error('Error creating task:', error);
    return NextResponse.json({ 
      message: 'Something went wrong while creating the task.', 
      error: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

