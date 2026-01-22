'use client'

import { useEffect, useState } from 'react'

interface Student {
  id: string
  name: string
  group: string | null
  password: string
  attempts: Attempt[]
}

interface Attempt {
  id: string
  startedAt: string
  finishedAt: string | null
  autoScore: number
  manualScore: number
  totalScore: number
  violationCount: number
  isCompleted: boolean
  violations: Violation[]
}

interface Violation {
  id: string
  type: string
  timestamp: string
}

interface Answer {
  id: string
  answer: string
  isCorrect: boolean | null
  points: number
  question: {
    number: number
    text: string
    type: string
    code: string | null
    points: number
    correctAnswer: string | null
  }
}

interface AttemptWithDetails extends Attempt {
  student: { name: string; group: string | null }
  answers: Answer[]
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'students' | 'results'>('students')
  const [students, setStudents] = useState<Student[]>([])
  const [attempts, setAttempts] = useState<AttemptWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [newStudent, setNewStudent] = useState({ name: '', group: '', password: '' })
  const [selectedAttempt, setSelectedAttempt] = useState<AttemptWithDetails | null>(null)
  const [expandedAnswers, setExpandedAnswers] = useState<Set<string>>(new Set())

  // Загрузка студентов
  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/admin/students')
      const data = await res.json()
      setStudents(data.students)
    } catch (error) {
      console.error('Fetch students error:', error)
    }
  }

  // Загрузка результатов
  const fetchResults = async () => {
    try {
      const res = await fetch('/api/admin/results')
      const data = await res.json()
      setAttempts(data.attempts)

      // Обновляем selectedAttempt если он выбран
      if (selectedAttempt) {
        const updated = data.attempts.find((a: AttemptWithDetails) => a.id === selectedAttempt.id)
        if (updated) {
          setSelectedAttempt(updated)
        }
      }
    } catch (error) {
      console.error('Fetch results error:', error)
    }
  }

  useEffect(() => {
    Promise.all([fetchStudents(), fetchResults()]).finally(() => setLoading(false))
  }, [])

  // Добавление студента
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStudent.name || !newStudent.password) return

    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      })

      if (res.ok) {
        setNewStudent({ name: '', group: '', password: '' })
        fetchStudents()
      } else {
        const data = await res.json()
        alert(data.error)
      }
    } catch (error) {
      console.error('Add student error:', error)
    }
  }

  // Удаление студента
  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Удалить студента и все его результаты?')) return

    try {
      await fetch('/api/admin/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      fetchStudents()
      fetchResults()
    } catch (error) {
      console.error('Delete student error:', error)
    }
  }

  // Генерация случайного пароля
  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let password = ''
    for (let i = 0; i < 6; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewStudent({ ...newStudent, password })
  }

  // Оценка ответа
  const handleGradeAnswer = async (answerId: string, points: number) => {
    try {
      await fetch('/api/admin/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answerId, points, isCorrect: points > 0 }),
      })
      fetchResults()
    } catch (error) {
      console.error('Grade answer error:', error)
    }
  }

  // Переключение развёрнутости ответа
  const toggleAnswerExpanded = (answerId: string) => {
    setExpandedAnswers((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(answerId)) {
        newSet.delete(answerId)
      } else {
        newSet.add(answerId)
      }
      return newSet
    })
  }

  const violationTypeLabels: Record<string, string> = {
    TAB_SWITCH: 'Переключение вкладки',
    WINDOW_BLUR: 'Потеря фокуса',
    PAGE_LEAVE: 'Попытка выхода',
    COPY_ATTEMPT: 'Попытка копирования',
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Загрузка...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">Админ-панель</h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Табы */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'students'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Студенты ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'results'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Результаты ({attempts.length})
          </button>
        </div>

        {activeTab === 'students' && (
          <div className="space-y-6">
            {/* Форма добавления */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">Добавить студента</h2>
              <form onSubmit={handleAddStudent} className="flex gap-4 flex-wrap">
                <input
                  type="text"
                  placeholder="ФИО студента"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="flex-1 min-w-[200px] px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-400"
                  required
                />
                <input
                  type="text"
                  placeholder="Группа (опционально)"
                  value={newStudent.group}
                  onChange={(e) => setNewStudent({ ...newStudent, group: e.target.value })}
                  className="w-40 px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-400"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Пароль"
                    value={newStudent.password}
                    onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                    className="w-32 px-4 py-2 border rounded-lg font-mono text-gray-900 placeholder:text-gray-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                    title="Сгенерировать пароль"
                  >
                    🎲
                  </button>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Добавить
                </button>
              </form>
            </div>

            {/* Список студентов */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ФИО</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Группа</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Пароль</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Статус</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Нарушения</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {students.map((student) => {
                    const lastAttempt = student.attempts[0]
                    return (
                      <tr key={student.id}>
                        <td className="px-4 py-3 text-gray-900">{student.name}</td>
                        <td className="px-4 py-3 text-gray-600">{student.group || '—'}</td>
                        <td className="px-4 py-3 font-mono text-blue-600">{student.password}</td>
                        <td className="px-4 py-3">
                          {lastAttempt?.isCompleted ? (
                            <span className="text-green-600">Завершён</span>
                          ) : lastAttempt ? (
                            <span className="text-yellow-600">В процессе</span>
                          ) : (
                            <span className="text-gray-400">Не начат</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {lastAttempt?.violationCount > 0 ? (
                            <span className="text-red-600 font-medium">
                              {lastAttempt.violationCount}
                            </span>
                          ) : (
                            <span className="text-gray-400">0</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleDeleteStudent(student.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Удалить
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Список результатов */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Результаты тестирования</h2>
              {attempts.map((attempt) => (
                <div
                  key={attempt.id}
                  onClick={() => setSelectedAttempt(attempt)}
                  className={`bg-white rounded-xl shadow-sm p-4 cursor-pointer transition ${
                    selectedAttempt?.id === attempt.id
                      ? 'ring-2 ring-blue-500'
                      : 'hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-900">{attempt.student.name}</p>
                      <p className="text-sm text-gray-500">{attempt.student.group}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{attempt.totalScore}</p>
                      <p className="text-xs text-gray-500">баллов</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-gray-600">
                      Авто: {attempt.autoScore}
                    </span>
                    <span className="text-gray-600">
                      Ручная: {attempt.manualScore}
                    </span>
                    {attempt.violationCount > 0 && (
                      <span className="text-red-600">
                        Нарушений: {attempt.violationCount}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Детали попытки */}
            {selectedAttempt && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">
                  Ответы: {selectedAttempt.student.name}
                </h2>

                {/* Нарушения */}
                {selectedAttempt.violations.length > 0 && (
                  <div className="bg-red-50 rounded-xl p-4">
                    <h3 className="font-medium text-red-800 mb-2">
                      Нарушения ({selectedAttempt.violations.length})
                    </h3>
                    <div className="space-y-1 text-sm">
                      {selectedAttempt.violations.map((v) => (
                        <div key={v.id} className="flex justify-between text-red-700">
                          <span>{violationTypeLabels[v.type] || v.type}</span>
                          <span>{new Date(v.timestamp).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ответы */}
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {selectedAttempt.answers.map((answer) => {
                    const isExpanded = expandedAnswers.has(answer.id)
                    const isFreeText = answer.question.type === 'FREE_TEXT'

                    return (
                      <div key={answer.id} className="bg-white rounded-xl shadow-sm p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium text-gray-500">
                            Вопрос {answer.question.number}
                          </span>
                          <span className="text-sm text-gray-500">
                            {answer.question.points} б.
                          </span>
                        </div>
                        <p className={`text-sm text-gray-700 mb-2 ${!isExpanded && isFreeText ? 'line-clamp-2' : ''}`}>
                          {answer.question.text}
                        </p>

                        {answer.question.type === 'MULTIPLE_CHOICE' ? (
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-1 rounded text-sm font-medium ${
                                answer.isCorrect
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              Ответ: {answer.answer}
                            </span>
                            <span className="text-sm text-gray-500">
                              (правильно: {answer.question.correctAnswer})
                            </span>
                          </div>
                        ) : (
                          <div>
                            {/* Кнопка развернуть/свернуть */}
                            <button
                              onClick={() => toggleAnswerExpanded(answer.id)}
                              className="text-sm text-blue-600 hover:text-blue-800 mb-2 flex items-center gap-1"
                            >
                              {isExpanded ? (
                                <>
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                  </svg>
                                  Свернуть ответ
                                </>
                              ) : (
                                <>
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                  </svg>
                                  Развернуть ответ
                                </>
                              )}
                            </button>

                            {/* Ответ студента */}
                            <pre
                              className={`bg-gray-900 text-green-400 p-3 rounded-lg text-sm mb-3 overflow-x-auto font-mono whitespace-pre-wrap ${
                                !isExpanded ? 'max-h-20 overflow-hidden' : ''
                              }`}
                            >
                              {answer.answer || '(пусто)'}
                            </pre>

                            {/* Оценка */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm text-gray-600">Баллы:</span>
                              {Array.from({ length: answer.question.points + 1 }, (_, i) => i).map((p) => (
                                <button
                                  key={p}
                                  onClick={() => handleGradeAnswer(answer.id, p)}
                                  className={`w-8 h-8 rounded text-sm font-medium ${
                                    answer.points === p
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                  }`}
                                >
                                  {p}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
