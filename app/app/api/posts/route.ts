
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Obtener todos los posts (feed principal)
export async function GET() {
  try {
    const posts = await prisma.post.findMany({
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
    })

    return NextResponse.json({ posts })

  } catch (error) {
    console.error('Error al obtener posts:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// Crear nueva publicación
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    if (!(session.user as any)?.isApproved && !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Tu cuenta está pendiente de aprobación' }, { status: 403 })
    }

    const { content, mediaUrls = [], mediaTypes = [] } = await req.json()

    if (!content?.trim() && (!mediaUrls || mediaUrls.length === 0)) {
      return NextResponse.json({ error: 'Debes incluir texto o al menos una imagen/video' }, { status: 400 })
    }

    const post = await prisma.post.create({
      data: {
        content: content?.trim() || '',
        mediaUrls: mediaUrls || [],
        mediaTypes: mediaTypes || [],
        userId: (session.user as any)?.id
      },
      include: {
        user: {
          select: { id: true, fullName: true, name: true }
        },
        _count: {
          select: { likes: true, comments: true }
        }
      }
    })

    return NextResponse.json({ post, message: 'Publicación creada exitosamente' })

  } catch (error) {
    console.error('Error al crear post:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
