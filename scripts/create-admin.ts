import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function createAdminUser() {
  try {
    // Check if admin user already exists
    const existingAdmin = await db.users.findUnique({
      where: { email: 'admin' }
    })

    if (existingAdmin) {
      console.log('Admin user already exists')
      return
    }

    // Create Admin user group if it doesn't exist
    let adminGroup = await db.userGrup.findFirst({
      where: { namaGrup: 'Administrator' }
    })

    if (!adminGroup) {
      adminGroup = await db.userGrup.create({
        data: {
          namaGrup: 'Administrator',
          keterangan: 'System administrator with full access'
        }
      })
      console.log('Created Administrator group')
    }

    // Hash the default password
    const hashedPassword = await bcrypt.hash('admin', 10)

    // Create admin user
    const adminUser = await db.users.create({
      data: {
        name: 'Administrator',
        email: 'admin',
        password: hashedPassword,
        userGrupId: adminGroup.id,
        isActive: true
      },
      include: {
        userGrup: true
      }
    })

    console.log('Admin user created successfully:', {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.userGrup?.namaGrup
    })

  } catch (error) {
    console.error('Error creating admin user:', error)
  } finally {
    await db.$disconnect()
  }
}

createAdminUser()