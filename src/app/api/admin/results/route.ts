import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - получить результаты всех студентов
export async function GET() {
  try {
    const attempts = await prisma.attempt.findMany({
      where: { isCompleted: true },
      include: {
        student: true,
        answers: {
          include: { question: true },
          orderBy: { question: { number: 'asc' } },
        },
        violations: {
          orderBy: { timestamp: 'asc' },
        },
      },
      orderBy: { finishedAt: 'desc' },
    })

    return NextResponse.json({ attempts })
  } catch (error) {
    console.error('Get results error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}

// POST - оценить практическое задание
export async function POST(request: NextRequest) {
  try {
    const { answerId, points, isCorrect } = await request.json()

    // Обновляем ответ
    const answer = await prisma.answer.update({
      where: { id: answerId },
      data: { points, isCorrect },
      include: {
        attempt: true,
        question: true,
      },
    })

    // Получаем все ответы с вопросами для пересчёта баллов
    const allAnswers = await prisma.answer.findMany({
      where: { attemptId: answer.attemptId },
      include: { question: true },
    })

    // Считаем автоматические баллы (вопросы с выбором)
    const autoScore = allAnswers
      .filter((a) => a.question.type === 'MULTIPLE_CHOICE' && a.isCorrect === true)
      .reduce((sum, a) => sum + a.points, 0)

    // Считаем ручные баллы (практические задания)
    const manualScore = allAnswers
      .filter((a) => a.question.type === 'FREE_TEXT')
      .reduce((sum, a) => sum + a.points, 0)

    // Обновляем попытку
    await prisma.attempt.update({
      where: { id: answer.attemptId },
      data: {
        autoScore,
        manualScore,
        totalScore: autoScore + manualScore,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Grade answer error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
