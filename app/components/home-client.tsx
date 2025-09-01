
'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Navbar } from '@/components/navbar'
import { PostCard } from '@/components/post-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, PlusCircle, Users } from 'lucide-react'
import Link from 'next/link'

interface Post {
  id: string
  content: string
  mediaUrls?: string[]
  mediaTypes?: string[]
  createdAt: string
  user: {
    id: string
    fullName: string | null
    name: string | null
  }
  comments: Array<{
    id: string
    content: string
    createdAt: string
    user: {
      id: string
      fullName: string | null
      name: string | null
    }
  }>
  likes: Array<{
    id: string
    user: {
      id: string
      fullName: string | null
      name: string | null
    }
  }>
  _count: {
    likes: number
    comments: number
  }
}

export function HomeClient() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return

    if (!session?.user) {
      router.push('/login')
      return
    }

    // Verificar si el usuario está aprobado (excepto admins)
    if (!(session.user as any)?.isApproved && !(session.user as any)?.isAdmin) {
      router.push('/pendiente-aprobacion')
      return
    }

    fetchPosts()
  }, [session, status, router])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/posts')
      
      if (response.ok) {
        const data = await response.json()
        setPosts(data?.posts || [])
      }
    } catch (error) {
      console.error('Error al cargar posts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (!session?.user) {
    return null
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header de bienvenida */}
        <Card className="mb-8 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center space-x-2">
              <Users className="h-7 w-7 text-green-600" />
              <span>Bienvenida a tu Comunidad Nutricional</span>
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Comparte tu proceso, conecta con otros y crea un ambiente de apoyo mutuo
            </p>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Link href="/nueva-publicacion">
              <Button className="bg-green-600 hover:bg-green-700">
                <PlusCircle className="h-4 w-4 mr-2" />
                Compartir mi progreso
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Feed de publicaciones */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Publicaciones recientes
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPosts}
              disabled={loading}
              className="flex items-center space-x-1"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
            </Button>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="w-full animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : posts?.length > 0 ? (
            posts.map((post) => (
              <PostCard 
                key={post?.id} 
                post={post} 
                onUpdate={fetchPosts}
              />
            ))
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay publicaciones aún
                </h3>
                <p className="text-gray-600 mb-4">
                  ¡Sé la primera persona en compartir tu progreso nutricional!
                </p>
                <Link href="/nueva-publicacion">
                  <Button className="bg-green-600 hover:bg-green-700">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Crear primera publicación
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
