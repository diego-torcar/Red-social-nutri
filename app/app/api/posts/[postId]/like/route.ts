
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

    const { postId } = params
    const userId = (session.user as any)?.id

    // Verificar si el post existe
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return NextResponse.json({ error: 'Publicación no encontrada' }, { status: 404 })
    }

    // Verificar si ya existe el like
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId
        }
      }
    })

    if (existingLike) {
      // Remover like
      await prisma.like.delete({
        where: { id: existingLike.id }
      })
      
      return NextResponse.json({ message: 'Like removido', liked: false })
    } else {
      // Agregar like
      await prisma.like.create({
        data: {
          userId,
          postId
        }
      })
      
      return NextResponse.json({ message: 'Like agregado', liked: true })
    }

  } catch (error) {
    console.error('Error al procesar like:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
