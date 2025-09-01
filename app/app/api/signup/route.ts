
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { email, password, fullName, phone } = await req.json()

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 })
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 12)

    // Crear usuario (por defecto no aprobado)
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        phone: phone || null,
        isApproved: false,
        isAdmin: false
      }
    })

    return NextResponse.json({
      message: 'Registro exitoso. Tu cuenta está pendiente de aprobación.',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName
      }
    })

  } catch (error) {
    console.error('Error en signup:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
