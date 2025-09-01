
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { userId, approved } = await req.json()

    if (!userId || typeof approved !== 'boolean') {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isApproved: approved },
      select: { id: true, fullName: true, email: true, isApproved: true }
    })

    return NextResponse.json({ 
      message: approved ? 'Usuario aprobado' : 'Usuario rechazado',
      user: updatedUser 
    })

  } catch (error) {
    console.error('Error en approve user:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
