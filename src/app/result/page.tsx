'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface Violation {
  type: string
  timestamp: string
}

interface TestResult {
  autoScore: number
  correctAnswers: number
  totalMultipleChoice: number
  answeredFreeText: number
  totalFreeText: number
  violationCount: number
  violations: Violation[]
}

const violationTypeLabels: Record<string, string> = {
  TAB_SWITCH: 'Переключение вкладки',
  WINDOW_BLUR: 'Потеря фокуса окна',
  PAGE_LEAVE: 'Попытка выхода',
  COPY_ATTEMPT: 'Попытка копирования',
}

export default function ResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<TestResult | null>(null)
  const [studentName, setStudentName] = useState('')
  const initialized = useRef(false)

  useEffect(() => {
    // Предотвращаем двойное выполнение в React Strict Mode
    if (initialized.current) return
    initialized.current = true

    const resultData = localStorage.getItem('testResult')
    const name = localStorage.getItem('studentName')

    if (!resultData) {
      router.push('/')
      return
    }

    setResult(JSON.parse(resultData))
    setStudentName(name || '')

    // Очищаем данные сессии после небольшой задержки
    setTimeout(() => {
      localStorage.removeItem('attemptId')
      localStorage.removeItem('testResult')
    }, 100)
  }, [router])

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Загрузка...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Тест завершён!
          </h1>
          <p className="text-gray-600">{studentName}</p>
        </div>

        {/* Результаты по тестовой части */}
        <div className="bg-blue-50 rounded-xl p-6 mb-4">
          <h2 className="text-lg font-semibold text-blue-800 mb-3">
            Тестовая часть
          </h2>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-600">Правильных ответов:</p>
              <p className="text-3xl font-bold text-blue-600">
                {result.correctAnswers} из {result.totalMultipleChoice}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-600">Баллов:</p>
              <p className="text-3xl font-bold text-blue-600">
                {result.autoScore}
              </p>
            </div>
          </div>
        </div>

        {/* Практические задания */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-medium text-yellow-800">
                Практические задания: {result.answeredFreeText} из {result.totalFreeText}
              </p>
              <p className="text-yellow-700 text-sm mt-1">
                Эти задания преподаватель проверит и добавит баллы.
              </p>
            </div>
          </div>
        </div>

        {/* Нарушения */}
        {result.violations && result.violations.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h2 className="text-lg font-semibold text-red-800">
                Нарушения: {result.violationCount}
              </h2>
            </div>

            <div className="space-y-2">
              {result.violations.map((violation, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center bg-white/50 rounded-lg px-3 py-2"
                >
                  <span className="text-red-700 text-sm">
                    {violationTypeLabels[violation.type] || violation.type}
                  </span>
                  <span className="text-red-600 text-sm font-mono">
                    {new Date(violation.timestamp).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-red-700 text-sm mt-3">
              Эта информация будет видна преподавателю.
            </p>
          </div>
        )}

        <p className="text-gray-500 text-sm text-center mt-6">
          Спасибо за прохождение теста!
        </p>
      </div>
    </main>
  )
}
