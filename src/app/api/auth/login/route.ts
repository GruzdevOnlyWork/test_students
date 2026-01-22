import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json(
        { error: 'Введите пароль' },
        { status: 400 }
      )
    }

    // Ищем студента по паролю
    const student = await prisma.student.findUnique({
      where: { password },
      include: {
        attempts: {
          where: { isCompleted: false },
          orderBy: { startedAt: 'desc' },
          take: 1,
        },
      },
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Неверный пароль' },
        { status: 401 }
      )
    }

    // Проверяем, есть ли уже завершённая попытка
    const completedAttempt = await prisma.attempt.findFirst({
      where: {
        studentId: student.id,
        isCompleted: true,
      },
    })

    if (completedAttempt) {
      return NextResponse.json(
        { error: 'Вы уже прошли этот тест' },
        { status: 403 }
      )
    }

    // Создаём новую попытку или используем существующую незавершённую
    let attempt = student.attempts[0]

    if (!attempt) {
      attempt = await prisma.attempt.create({
        data: {
          studentId: student.id,
        },
      })
    }

    return NextResponse.json({
      attemptId: attempt.id,
      studentName: student.name,
      studentGroup: student.group,
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
