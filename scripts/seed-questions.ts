import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Правильные ответы для вопросов с вариантами
const correctAnswers: Record<number, string> = {
  1: 'c',   // test_variable - правильное имя переменной
  2: 'd',   // 15 (num + 5 = 10 + 5)
  3: 'c',   // 3 (10 // 3 = 3, целочисленное деление)
  4: 'd',   // 11 (5 + 3*2 = 5 + 6 = 11)
  5: 'd',   // 1 (13 % 3 = 1, остаток от деления)
  6: 'b',   // 8 (x += 3 -> 5 + 3 = 8)
  7: 'd',   // 8 (2 ** 3 = 8)
  12: 'c',  // H (txt[0] = 'H')
  13: 'd',  // 8 (длина 'ab cd ef' включая пробелы = 8)
  14: 'c',  // HelloWorld (конкатенация без пробела)
  15: 'd',  // txt[-1] - последний символ
  16: 'b',  // HaHaHa ('Ha' * 3)
  17: 'c',  // len()
  22: 'd',  // Возникнет ошибка (нельзя сложить str и int)
  23: 'c',  // int()
  24: 'd',  // 30 (int('25') + 5 = 30)
  25: 'b',  // str()
  28: 'c',  // Больше (10 > 5)
  29: 'd',  // == (оператор сравнения)
  30: 'b',  // Да (5 > 0 and 5 < 10)
  31: 'd',  // elif
  32: 'd',  // Равно (10 != 10 = False)
  33: 'c',  // or
  34: 'd',  // Истина (5 > 0 = True, or не проверяет второе условие)
}

// Структура вопросов
interface QuestionData {
  number: number
  text: string
  type: 'MULTIPLE_CHOICE' | 'FREE_TEXT'
  code: string | null
  points: number
  section: string
  correctAnswer: string | null
  options: { letter: string; text: string }[]
}

const questions: QuestionData[] = [
  // Раздел 1: Переменные и числа (25 баллов)
  {
    number: 1,
    text: 'Какое имя переменной является корректным в Python?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 1,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'test variable' },
      { letter: 'b', text: '2test' },
      { letter: 'c', text: 'test_variable' },
      { letter: 'd', text: 'test-variable' },
    ],
  },
  {
    number: 2,
    text: 'Что выведет следующий код?',
    type: 'MULTIPLE_CHOICE',
    code: 'num = 10\nprint(num + 5)',
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '10' },
      { letter: 'b', text: '105' },
      { letter: 'c', text: 'Ошибка' },
      { letter: 'd', text: '15' },
    ],
  },
  {
    number: 3,
    text: 'Чему равен результат выражения: 10 // 3?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: '3.33' },
      { letter: 'b', text: '1' },
      { letter: 'c', text: '3' },
      { letter: 'd', text: '4' },
    ],
  },
  {
    number: 4,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: 'print(5 + 3 * 2)',
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '16' },
      { letter: 'b', text: '10' },
      { letter: 'c', text: '13' },
      { letter: 'd', text: '11' },
    ],
  },
  {
    number: 5,
    text: 'Чему равен результат выражения: 13 % 3?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '4' },
      { letter: 'b', text: '3' },
      { letter: 'c', text: '0' },
      { letter: 'd', text: '1' },
    ],
  },
  {
    number: 6,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: 'x = 5\nx += 3\nprint(x)',
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'b',
    options: [
      { letter: 'a', text: '53' },
      { letter: 'b', text: '8' },
      { letter: 'c', text: '5' },
      { letter: 'd', text: '3' },
    ],
  },
  {
    number: 7,
    text: 'Чему равно 2 ** 3?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '5' },
      { letter: 'b', text: '6' },
      { letter: 'c', text: '9' },
      { letter: 'd', text: '8' },
    ],
  },
  {
    number: 8,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Создайте переменные a = 8 и b = 3. Вычислите и выведите результат деления без остатка.',
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: null,
    options: [],
  },
  {
    number: 9,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Напишите код, который увеличивает переменную count с начальным значением 10 на 5 единиц, используя сокращенную форму записи.',
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: null,
    options: [],
  },
  {
    number: 10,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Вычислите значение выражения: (12 + 8) * 2 - 5. Сохраните результат в переменной result и выведите его.',
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: null,
    options: [],
  },
  {
    number: 11,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Дано отрицательное число num = -15. Вычислите его абсолютное значение (число с обратным знаком) и выведите результат.',
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 1: Переменные и числа',
    correctAnswer: null,
    options: [],
  },

  // Раздел 2: Работа со строками (25 баллов)
  {
    number: 12,
    text: 'Что выведет следующий код?',
    type: 'MULTIPLE_CHOICE',
    code: "txt = 'Hello'\nprint(txt[0])",
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'e' },
      { letter: 'b', text: 'Hello' },
      { letter: 'c', text: 'H' },
      { letter: 'd', text: 'Ошибка' },
    ],
  },
  {
    number: 13,
    text: "Чему равна длина строки 'ab cd ef'?",
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '6' },
      { letter: 'b', text: '7' },
      { letter: 'c', text: '5' },
      { letter: 'd', text: '8' },
    ],
  },
  {
    number: 14,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "print('Hello' + 'World')",
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'Ошибка' },
      { letter: 'b', text: 'Hello World' },
      { letter: 'c', text: 'HelloWorld' },
      { letter: 'd', text: 'Hello+World' },
    ],
  },
  {
    number: 15,
    text: "Как получить последний символ строки txt = 'Python'?",
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: 'txt[6]' },
      { letter: 'b', text: 'txt[5]' },
      { letter: 'c', text: 'txt[0]' },
      { letter: 'd', text: 'txt[-1]' },
    ],
  },
  {
    number: 16,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "print('Ha' * 3)",
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'b',
    options: [
      { letter: 'a', text: 'Ошибка' },
      { letter: 'b', text: 'HaHaHa' },
      { letter: 'c', text: 'Ha Ha Ha' },
      { letter: 'd', text: 'Ha3' },
    ],
  },
  {
    number: 17,
    text: 'Какая функция используется для получения длины строки?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'size()' },
      { letter: 'b', text: 'count()' },
      { letter: 'c', text: 'len()' },
      { letter: 'd', text: 'length()' },
    ],
  },
  {
    number: 18,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Создайте строку txt = 'Python'. Выведите третий символ этой строки.",
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: null,
    options: [],
  },
  {
    number: 19,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Даны три строки: txt1 = 'Привет', txt2 = ', ', txt3 = 'мир!'. Объедините их в одну строку и выведите результат.",
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: null,
    options: [],
  },
  {
    number: 20,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Создайте строку word = 'test' и выведите ее 5 раз подряд (без пробелов).",
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: null,
    options: [],
  },
  {
    number: 21,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Дана строка name = 'Alexander'. Найдите и выведите ее длину.",
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 2: Работа со строками',
    correctAnswer: null,
    options: [],
  },

  // Раздел 3: Типизация и преобразование (15 баллов)
  {
    number: 22,
    text: "Что произойдет при выполнении кода print('5' + 3)?",
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: 'Выведет 8' },
      { letter: 'b', text: "Выведет '5' + 3" },
      { letter: 'c', text: 'Выведет 53' },
      { letter: 'd', text: 'Возникнет ошибка' },
    ],
  },
  {
    number: 23,
    text: 'Какая функция преобразует строку в целое число?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'number()' },
      { letter: 'b', text: 'float()' },
      { letter: 'c', text: 'int()' },
      { letter: 'd', text: 'str()' },
    ],
  },
  {
    number: 24,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "num = int('25')\nprint(num + 5)",
    points: 2,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: 'Ошибка' },
      { letter: 'b', text: '25' },
      { letter: 'c', text: '255' },
      { letter: 'd', text: '30' },
    ],
  },
  {
    number: 25,
    text: 'Какая функция преобразует число в строку?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: 'b',
    options: [
      { letter: 'a', text: 'char()' },
      { letter: 'b', text: 'str()' },
      { letter: 'c', text: 'string()' },
      { letter: 'd', text: 'text()' },
    ],
  },
  {
    number: 26,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Дана строка num_str = '42'. Преобразуйте ее в число, умножьте на 2 и выведите результат.",
    type: 'FREE_TEXT',
    code: null,
    points: 4,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: null,
    options: [],
  },
  {
    number: 27,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Даны число age = 25 и строка text = 'Мне '. Объедините их так, чтобы вывелось: 'Мне 25'.",
    type: 'FREE_TEXT',
    code: null,
    points: 3,
    section: 'Раздел 3: Типизация и преобразование',
    correctAnswer: null,
    options: [],
  },

  // Раздел 4: Условия и логические выражения (35 баллов)
  {
    number: 28,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "x = 10\nif x > 5:\n    print('Больше')\nelse:\n    print('Меньше')",
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'Ничего не выведет' },
      { letter: 'b', text: 'Меньше' },
      { letter: 'c', text: 'Больше' },
      { letter: 'd', text: 'Ошибка' },
    ],
  },
  {
    number: 29,
    text: 'Какой оператор проверяет равенство в Python?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '===' },
      { letter: 'b', text: '=' },
      { letter: 'c', text: '!=' },
      { letter: 'd', text: '==' },
    ],
  },
  {
    number: 30,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "x = 5\nif x > 0 and x < 10:\n    print('Да')\nelse:\n    print('Нет')",
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'b',
    options: [
      { letter: 'a', text: 'Нет' },
      { letter: 'b', text: 'Да' },
      { letter: 'c', text: 'Ничего не выведет' },
      { letter: 'd', text: 'Ошибка' },
    ],
  },
  {
    number: 31,
    text: 'Какое ключевое слово используется для проверки дополнительного условия?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: 'if else' },
      { letter: 'b', text: 'elseif' },
      { letter: 'c', text: 'else' },
      { letter: 'd', text: 'elif' },
    ],
  },
  {
    number: 32,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "x = 10\nif x != 10:\n    print('Не равно')\nelse:\n    print('Равно')",
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '10' },
      { letter: 'b', text: 'Не равно' },
      { letter: 'c', text: 'Ошибка' },
      { letter: 'd', text: 'Равно' },
    ],
  },
  {
    number: 33,
    text: 'Какой оператор означает логическое ИЛИ?',
    type: 'MULTIPLE_CHOICE',
    code: null,
    points: 2,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'c',
    options: [
      { letter: 'a', text: 'and' },
      { letter: 'b', text: 'not' },
      { letter: 'c', text: 'or' },
      { letter: 'd', text: '||' },
    ],
  },
  {
    number: 34,
    text: 'Что выведет код?',
    type: 'MULTIPLE_CHOICE',
    code: "x = 5\nif x > 0 or x < -10:\n    print('Истина')\nelse:\n    print('Ложь')",
    points: 3,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: 'd',
    options: [
      { letter: 'a', text: '5' },
      { letter: 'b', text: 'Ошибка' },
      { letter: 'c', text: 'Ложь' },
      { letter: 'd', text: 'Истина' },
    ],
  },
  {
    number: 35,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Напишите код, который запрашивает у пользователя число и проверяет, положительное оно или отрицательное.',
    type: 'FREE_TEXT',
    code: null,
    points: 5,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: null,
    options: [],
  },
  {
    number: 36,
    text: 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Напишите код, который проверяет, находится ли число x в диапазоне от 10 до 20 включительно.',
    type: 'FREE_TEXT',
    code: null,
    points: 5,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: null,
    options: [],
  },
  {
    number: 37,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Создайте переменную age = 18. Используя конструкцию if-elif-else, выведите: 'Ребенок' (если меньше 13), 'Подросток' (если от 13 до 17), 'Взрослый' (если 18 и больше).",
    type: 'FREE_TEXT',
    code: null,
    points: 5,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: null,
    options: [],
  },
  {
    number: 38,
    text: "ПРАКТИЧЕСКОЕ ЗАДАНИЕ: Напишите программу, которая проверяет, делится ли число x на 2 или на 3. Если да, выведите 'Делится', иначе 'Не делится'.",
    type: 'FREE_TEXT',
    code: null,
    points: 5,
    section: 'Раздел 4: Условия и логические выражения',
    correctAnswer: null,
    options: [],
  },
]

async function main() {
  console.log('Очистка существующих вопросов...')
  await prisma.option.deleteMany()
  await prisma.question.deleteMany()

  console.log('Добавление вопросов...')

  for (const q of questions) {
    const question = await prisma.question.create({
      data: {
        number: q.number,
        text: q.text,
        type: q.type,
        code: q.code,
        points: q.points,
        section: q.section,
        correctAnswer: q.correctAnswer,
      },
    })

    if (q.options.length > 0) {
      await prisma.option.createMany({
        data: q.options.map((opt) => ({
          questionId: question.id,
          letter: opt.letter,
          text: opt.text,
        })),
      })
    }

    console.log(`  Вопрос ${q.number}: ${q.text.substring(0, 50)}...`)
  }

  console.log(`\nГотово! Добавлено ${questions.length} вопросов.`)

  // Выводим статистику
  const multipleChoice = questions.filter(q => q.type === 'MULTIPLE_CHOICE').length
  const freeText = questions.filter(q => q.type === 'FREE_TEXT').length
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)

  console.log(`\nСтатистика:`)
  console.log(`  Вопросы с вариантами: ${multipleChoice}`)
  console.log(`  Практические задания: ${freeText}`)
  console.log(`  Всего баллов: ${totalPoints}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
