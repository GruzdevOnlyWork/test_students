import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - получить всех студентов
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        attempts: {
          include: {
            violations: true,
          },
          orderBy: { startedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ students })
  } catch (error) {
    console.error('Get students error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

// POST - добавить студента
export async function POST(request: NextRequest) {
  try {
    const { name, group, password } = await request.json()

    if (!name || !password) {
      return NextResponse.json(
        { error: 'Имя и пароль обязательны' },
        { status: 400 }
      )
    }

    // Проверяем уникальность пароля
    const existingStudent = await prisma.student.findUnique({
      where: { password },
    })

    if (existingStudent) {
      return NextResponse.json(
        { error: 'Такой пароль уже существует' },
        { status: 400 }
      )
    }

    const student = await prisma.student.create({
      data: { name, group, password },
    })

    return NextResponse.json({ student })
  } catch (error) {
    console.error('Create student error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

// DELETE - удалить студента
export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json()

    await prisma.student.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete student error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
