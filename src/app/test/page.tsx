'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Option {
  letter: string
  text: string
}

interface Question {
  id: string
  number: number
  text: string
  type: 'MULTIPLE_CHOICE' | 'FREE_TEXT'
  code: string | null
  points: number
  section: string
  options: Option[]
  savedAnswer: string | null
}

export default function TestPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [violationCount, setViolationCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [currentSection, setCurrentSection] = useState<string | null>(null)

  // Получаем attemptId из localStorage
  useEffect(() => {
    const id = localStorage.getItem('attemptId')
    const name = localStorage.getItem('studentName')

    if (!id) {
      router.push('/')
      return
    }

    setAttemptId(id)
    setStudentName(name || '')
  }, [router])

  // Загружаем вопросы
  useEffect(() => {
    if (!attemptId) return

    const fetchQuestions = async () => {
      try {
        const res = await fetch('/api/test', {
          headers: { 'x-attempt-id': attemptId },
        })

        if (!res.ok) {
          if (res.status === 403) {
            router.push('/result')
            return
          }
          router.push('/')
          return
        }

        const data = await res.json()
        setQuestions(data.questions)
        setViolationCount(data.violationCount)

        // Восстанавливаем сохранённые ответы
        const savedAnswers: Record<string, string> = {}
        data.questions.forEach((q: Question) => {
          if (q.savedAnswer) {
            savedAnswers[q.id] = q.savedAnswer
          }
        })
        setAnswers(savedAnswers)

        // Устанавливаем первый раздел
        if (data.questions.length > 0) {
          setCurrentSection(data.questions[0].section)
        }
      } catch {
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    fetchQuestions()
  }, [attemptId, router])

  // Функция для записи нарушения
  const recordViolation = useCallback(async (type: string) => {
    if (!attemptId) return

    try {
      const res = await fetch('/api/violation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-attempt-id': attemptId,
        },
        body: JSON.stringify({ type }),
      })

      if (res.ok) {
        const data = await res.json()
        setViolationCount(data.violationCount)
      }
    } catch (error) {
      console.error('Failed to record violation:', error)
    }
  }, [attemptId])

  // Отслеживание нарушений
  useEffect(() => {
    if (!attemptId) return

    // Переключение вкладки (свернул браузер, переключился на другую вкладку/приложение)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('TAB_SWITCH')
      }
    }

    // Попытка покинуть страницу (закрыть вкладку, обновить, назад)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      recordViolation('PAGE_LEAVE')
      e.preventDefault()
      e.returnValue = ''
    }

    // Попытка копирования
    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault()
      recordViolation('COPY_ATTEMPT')
    }

    // Блокируем правый клик
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('contextmenu', handleContextMenu)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [attemptId, recordViolation])

  // Сохранение ответа
  const saveAnswer = async (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))

    if (!attemptId) return

    try {
      await fetch('/api/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-attempt-id': attemptId,
        },
        body: JSON.stringify({ questionId, answer }),
      })
    } catch (error) {
      console.error('Failed to save answer:', error)
    }
  }

  // Завершение теста
  const handleSubmit = async () => {
    if (!attemptId) return

    const unanswered = questions.filter((q) => !answers[q.id])
    if (unanswered.length > 0) {
      const confirm = window.confirm(
        `У вас ${unanswered.length} вопрос(ов) без ответа. Вы уверены, что хотите завершить тест?`
      )
      if (!confirm) return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/test/submit', {
        method: 'POST',
        headers: { 'x-attempt-id': attemptId },
      })

      if (res.ok) {
        const data = await res.json()
        localStorage.setItem('testResult', JSON.stringify(data))
        router.push('/result')
      }
    } catch (error) {
      console.error('Submit error:', error)
      alert('Ошибка при отправке теста')
    } finally {
      setSubmitting(false)
    }
  }

  // Группируем вопросы по разделам
  const sections = [...new Set(questions.map((q) => q.section))]
  const currentQuestions = questions.filter((q) => q.section === currentSection)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Загрузка теста...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Шапка */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-800">
              Тестирование по Python
            </h1>
            <p className="text-sm text-gray-600">{studentName}</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {submitting ? 'Отправка...' : 'Завершить тест'}
            </button>
          </div>
        </div>
      </header>

      {/* Навигация по разделам */}
      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto py-2">
            {sections.map((section) => {
              const sectionQuestions = questions.filter((q) => q.section === section)
              const answeredCount = sectionQuestions.filter((q) => answers[q.id]).length

              return (
                <button
                  key={section}
                  onClick={() => setCurrentSection(section)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                    currentSection === section
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {section}
                  <span className="ml-2 opacity-75">
                    ({answeredCount}/{sectionQuestions.length})
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Вопросы */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="space-y-6">
          {currentQuestions.map((question) => (
            <div
              key={question.id}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-start gap-4 mb-4">
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  №{question.number}
                </span>
                <span className="text-gray-500 text-sm">
                  {question.points} {question.points === 1 ? 'балл' : question.points < 5 ? 'балла' : 'баллов'}
                </span>
                {answers[question.id] && (
                  <span className="ml-auto text-green-600 text-sm">✓ Отвечено</span>
                )}
              </div>

              <p className="text-gray-800 mb-4 whitespace-pre-wrap">{question.text}</p>

              {question.code && (
                <pre className="bg-gray-900 text-green-400 p-4 rounded-lg mb-4 overflow-x-auto text-sm font-mono">
                  {question.code}
                </pre>
              )}

              {question.type === 'MULTIPLE_CHOICE' ? (
                <div className="space-y-2">
                  {question.options.map((option) => (
                    <label
                      key={option.letter}
                      className={`flex items-center p-3 rounded-lg border cursor-pointer transition ${
                        answers[question.id] === option.letter
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option.letter}
                        checked={answers[question.id] === option.letter}
                        onChange={() => saveAnswer(question.id, option.letter)}
                        className="sr-only"
                      />
                      <span className="w-8 h-8 flex items-center justify-center rounded-full border-2 mr-3 font-medium text-sm">
                        {option.letter}
                      </span>
                      <span className="text-gray-700">{option.text}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  value={answers[question.id] || ''}
                  onChange={(e) => saveAnswer(question.id, e.target.value)}
                  placeholder="Введите ваш код здесь..."
                  className="w-full h-40 p-4 border border-gray-300 rounded-lg font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              )}
            </div>
          ))}
        </div>

        {/* Навигация между разделами */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => {
              const idx = sections.indexOf(currentSection!)
              if (idx > 0) setCurrentSection(sections[idx - 1])
            }}
            disabled={sections.indexOf(currentSection!) === 0}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Предыдущий раздел
          </button>
          <button
            onClick={() => {
              const idx = sections.indexOf(currentSection!)
              if (idx < sections.length - 1) setCurrentSection(sections[idx + 1])
            }}
            disabled={sections.indexOf(currentSection!) === sections.length - 1}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Следующий раздел →
          </button>
        </div>
      </main>

    </div>
  )
}
