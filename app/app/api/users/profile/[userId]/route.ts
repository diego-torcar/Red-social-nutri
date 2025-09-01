
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

interface RouteContext {
  params: {
    userId: string
  }
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { userId } = params

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        name: true,
        bio: true,
        createdAt: true,
        posts: {
          include: {
            user: {
              select: { id: true, fullName: true, name: true }
            },
            comments: {
              include: {
                user: {
                  select: { id: true, fullName: true, name: true }
                }
              },
              orderBy: { createdAt: 'desc' }
            },
            likes: {
              include: {
                user: {
                  select: { id: true, fullName: true, name: true }
                }
              }
            },
            _count: {
              select: { likes: true, comments: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: { posts: true }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ user })

  } catch (error) {
    console.error('Error al obtener perfil:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
