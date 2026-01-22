import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ViolationType } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const attemptId = request.headers.get('x-attempt-id')
    const { type } = await request.json()

    if (!attemptId) {
      return NextResponse.json(
        { error: 'Не авторизован' },
        { status: 401 }
      )
    }

    // Проверяем, что тип нарушения валиден
    if (!Object.values(ViolationType).includes(type)) {
      return NextResponse.json(
        { error: 'Неверный тип нарушения' },
        { status: 400 }
      )
    }

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
    })

    if (!attempt || attempt.isCompleted) {
      return NextResponse.json(
        { error: 'Тест недоступен' },
        { status: 403 }
      )
    }

    // Записываем нарушение
    await prisma.violation.create({
      data: {
        attemptId,
        type: type as ViolationType,
      },
    })

    // Увеличиваем счётчик нарушений
    const updatedAttempt = await prisma.attempt.update({
      where: { id: attemptId },
      data: {
        violationCount: { increment: 1 },
      },
    })

    return NextResponse.json({
      success: true,
      violationCount: updatedAttempt.violationCount,
    })
  } catch (error) {
    console.error('Violation error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
