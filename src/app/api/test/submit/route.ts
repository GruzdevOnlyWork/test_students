import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const attemptId = request.headers.get('x-attempt-id')

    if (!attemptId) {
      return NextResponse.json(
        { error: 'Не авторизован' },
        { status: 401 }
      )
    }

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: {
          include: { question: true },
        },
      },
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

    // Подсчитываем автоматические баллы (только для вопросов с вариантами)
    let autoScore = 0
    let correctAnswers = 0
    let totalMultipleChoice = 0

    for (const answer of attempt.answers) {
      if (answer.question.type === 'MULTIPLE_CHOICE') {
        totalMultipleChoice++
        const isCorrect = answer.answer.toLowerCase() === answer.question.correctAnswer?.toLowerCase()

        if (isCorrect) {
          autoScore += answer.question.points
          correctAnswers++
        }

        // Обновляем ответ с результатом проверки
        await prisma.answer.update({
          where: { id: answer.id },
          data: {
            isCorrect,
            points: isCorrect ? answer.question.points : 0,
          },
        })
      }
    }

    // Завершаем попытку
    const updatedAttempt = await prisma.attempt.update({
      where: { id: attemptId },
      data: {
        isCompleted: true,
        finishedAt: new Date(),
        autoScore,
        totalScore: autoScore, // Пока только автоматические баллы
      },
      include: {
        violations: {
          orderBy: { timestamp: 'asc' },
        },
      },
    })

    // Считаем количество вопросов с вариантами в базе
    const totalQuestionsMultiple = await prisma.question.count({
      where: { type: 'MULTIPLE_CHOICE' },
    })

    // Считаем количество практических заданий
    const totalFreeText = await prisma.question.count({
      where: { type: 'FREE_TEXT' },
    })

    // Считаем сколько практических заданий ответил студент
    const answeredFreeText = attempt.answers.filter(
      (a) => a.question.type === 'FREE_TEXT' && a.answer.trim() !== ''
    ).length

    // Формируем данные о нарушениях
    const violations = updatedAttempt.violations.map((v) => ({
      type: v.type,
      timestamp: v.timestamp.toISOString(),
    }))

    return NextResponse.json({
      success: true,
      autoScore,
      correctAnswers,
      totalMultipleChoice: totalQuestionsMultiple,
      answeredFreeText,
      totalFreeText,
      violationCount: updatedAttempt.violationCount,
      violations,
    })
  } catch (error) {
    console.error('Submit test error:', error)
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
