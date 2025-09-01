
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

interface RouteContext {
  params: {
    postId: string
  }
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    if (!(session.user as any)?.isApproved && !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Tu cuenta está pendiente de aprobación' }, { status: 403 })
    }

    const { postId } = params
    const { content } = await req.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: 'El contenido es requerido' }, { status: 400 })
    }

    // Verificar si el post existe
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return NextResponse.json({ error: 'Publicación no encontrada' }, { status: 404 })
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId: (session.user as any)?.id,
        postId
      },
      include: {
        user: {
          select: { id: true, fullName: true, name: true }
        }
      }
    })

    return NextResponse.json({ comment, message: 'Comentario agregado exitosamente' })

  } catch (error) {
    console.error('Error al crear comentario:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
