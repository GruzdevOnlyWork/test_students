import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - получить вопросы теста
export async function GET(request: NextRequest) {
  try {
    const attemptId = request.headers.get('x-attempt-id')

    if (!attemptId) {
      return NextResponse.json(
        { error: 'Не авторизован' },
        { status: 401 }
      )
    }

    // Проверяем попытку
    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: { student: true },
    })

    if (!attempt) {
      return NextResponse.json(
        { error: 'Попытка не найдена' },
        { status: 404 }
      )
    }

    if (attempt.isCompleted) {
      return NextResponse.json(
        { error: 'Тест уже завершён' },
        { status: 403 }
      )
    }

    // Получаем все вопросы с вариантами ответов
    const questions = await prisma.question.findMany({
      orderBy: { number: 'asc' },
      include: {
        options: {
          orderBy: { letter: 'asc' },
        },
      },
    })

    // Получаем уже данные ответы
    const answers = await prisma.answer.findMany({
      where: { attemptId },
    })

    const answersMap = answers.reduce((acc, ans) => {
      acc[ans.questionId] = ans.answer
      return acc
    }, {} as Record<string, string>)

    return NextResponse.json({
      questions: questions.map((q) => ({
        id: q.id,
        number: q.number,
        text: q.text,
        type: q.type,
        code: q.code,
        points: q.points,
        section: q.section,
        options: q.options.map((o) => ({
          letter: o.letter,
          text: o.text,
        })),
        savedAnswer: answersMap[q.id] || null,
      })),
      violationCount: attempt.violationCount,
    })
  } catch (error) {
    console.error('Get test error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

// POST - сохранить ответ
export async function POST(request: NextRequest) {
  try {
    const attemptId = request.headers.get('x-attempt-id')
    const { questionId, answer } = await request.json()

    if (!attemptId) {
      return NextResponse.json(
        { error: 'Не авторизован' },
        { status: 401 }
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

    // Сохраняем или обновляем ответ
    await prisma.answer.upsert({
      where: {
        attemptId_questionId: {
          attemptId,
          questionId,
        },
      },
      update: { answer },
      create: {
        attemptId,
        questionId,
        answer,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Save answer error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
