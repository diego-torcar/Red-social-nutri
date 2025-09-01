
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...')

  try {
    // Crear administradores por defecto
    const admin1Password = await bcrypt.hash('admin123', 12)
    const admin2Password = await bcrypt.hash('nutriologa2024', 12)

    // Crear primer administrador
    const admin1 = await prisma.user.upsert({
      where: { email: 'admin@nutricion.com' },
      update: {},
      create: {
        email: 'admin@nutricion.com',
        password: admin1Password,
        fullName: 'Administradora Principal',
        isAdmin: true,
        isApproved: true,
        bio: 'Administradora principal de la comunidad nutricional. Aquí para apoyar y moderar nuestra comunidad segura.'
      }
    })

    // Crear segunda administradora
    const admin2 = await prisma.user.upsert({
      where: { email: 'nutriologa@comunidad.com' },
      update: {},
      create: {
        email: 'nutriologa@comunidad.com',
        password: admin2Password,
        fullName: 'Dra. María González',
        phone: '+52 55 1234 5678',
        isAdmin: true,
        isApproved: true,
        bio: 'Nutrióloga certificada con 10 años de experiencia. Mi pasión es ayudar a las personas a desarrollar una relación saludable con la comida.'
      }
    })

    // Crear usuario de prueba (no admin, aprobado para testing)
    const testUserPassword = await bcrypt.hash('johndoe123', 12)
    const testUser = await prisma.user.upsert({
      where: { email: 'john@doe.com' },
      update: {},
      create: {
        email: 'john@doe.com',
        password: testUserPassword,
        fullName: 'Usuario de Prueba',
        isAdmin: false,
        isApproved: true,
        bio: 'Cuenta de prueba para testing de la aplicación.'
      }
    })

    // Crear algunas publicaciones de ejemplo
    await prisma.post.create({
      data: {
        content: '¡Bienvenidas a nuestra comunidad nutricional! 🌱\n\nEste es un espacio seguro donde pueden compartir sus experiencias, logros, desafíos y todo lo relacionado con su proceso nutricional. Recuerden que cada pequeño paso cuenta y que estamos aquí para apoyarnos mutuamente.\n\nNo duden en compartir sus dudas, celebrar sus logros o pedir consejos. ¡Juntas somos más fuertes!',
        userId: admin2.id
      }
    })

    await prisma.post.create({
      data: {
        content: 'Hoy quiero compartir algo que me ha funcionado mucho: planificar mis comidas los domingos. 📅\n\nAntes me estresaba mucho pensar qué cocinar cada día, y terminaba comiendo cualquier cosa. Ahora dedico una hora los domingos a planificar toda la semana y ha sido un cambio increíble.\n\n¿Ustedes tienen alguna estrategia similar? Me encantaría conocer sus tips 💚',
        userId: testUser.id
      }
    })

    console.log('✅ Seed completado exitosamente!')
    console.log('\n📋 Usuarios creados:')
    console.log(`👑 Admin 1: ${admin1.email} - Contraseña: admin123`)
    console.log(`👑 Admin 2: ${admin2.email} - Contraseña: nutriologa2024`) 
    console.log(`👤 Usuario prueba: ${testUser.email} - Contraseña: johndoe123`)
    console.log('\n🎉 ¡La base de datos está lista!')

  } catch (error) {
    console.error('❌ Error en el seed:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
