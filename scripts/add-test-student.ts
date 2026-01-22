import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const student = await prisma.student.create({
    data: {
      name: 'Тестовый Студент',
      group: 'Группа 101',
      password: 'TEST123',
    },
  })

  console.log('\n✅ Тестовый студент создан!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`  ФИО:    ${student.name}`)
  console.log(`  Группа: ${student.group}`)
  console.log(`  Пароль: ${student.password}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\nИспользуйте пароль TEST123 для входа на http://localhost:3000\n')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
