const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const db = new PrismaClient()

async function createAdmin() {
  try {
    console.log('Creating admin user...')
    
    // Delete existing admin if any
    await db.users.deleteMany({
      where: { email: 'admin' }
    }).catch(() => console.log('No existing admin to delete'))
    
    // Create admin group
    const adminGroup = await db.userGrup.upsert({
      where: { namaGrup: 'Administrator' },
      update: {},
      create: {
        namaGrup: 'Administrator',
        keterangan: 'System administrator with full access'
      }
    })
    
    console.log('Admin group created:', adminGroup.id)
    
    // Hash password
    const hashedPassword = await bcrypt.hash('admin', 10)
    console.log('Password hashed')
    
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
    
    console.log('Admin user created successfully:')
    console.log('- ID:', adminUser.id)
    console.log('- Email:', adminUser.email)
    console.log('- Name:', adminUser.name)
    console.log('- Role:', adminUser.userGrup?.namaGrup)
    console.log('- Active:', adminUser.isActive)
    
  } catch (error) {
    console.error('Error creating admin:', error)
  } finally {
    await db.$disconnect()
  }
}

createAdmin()