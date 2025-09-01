
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { User, Calendar, BookOpen, ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { PostCard } from '@/components/post-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface ProfileUser {
  id: string
  fullName: string | null
  name: string | null
  bio: string | null
  createdAt: string
  posts: Array<{
    id: string
    content: string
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
  }>
  _count: {
    posts: number
  }
}

interface PerfilClientProps {
  userId: string
}

export function PerfilClient({ userId }: PerfilClientProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null)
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

    fetchProfile()
  }, [session, status, router, userId])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/users/profile/${userId}`)
      
      if (response.ok) {
        const data = await response.json()
        setProfileUser(data?.user || null)
      }
    } catch (error) {
      console.error('Error al cargar perfil:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-1/4"></div>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-20 h-20 bg-gray-300 rounded-full"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-6 bg-gray-300 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (!session?.user || !profileUser) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p>Usuario no encontrado</p>
          <Link href="/">
            <Button className="mt-4">Volver al inicio</Button>
          </Link>
        </div>
      </div>
    )
  }

  const userName = profileUser?.fullName || profileUser?.name || 'Usuario'
  const isOwnProfile = (session.user as any)?.id === profileUser?.id

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {isOwnProfile ? 'Mi Perfil' : `Perfil de ${userName}`}
          </h1>
        </div>

        {/* Información del perfil */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">
              Información del perfil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start space-x-6">
              <div className="flex items-center justify-center w-20 h-20 bg-green-100 rounded-full flex-shrink-0">
                <User className="w-10 h-10 text-green-600" />
              </div>
              
              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {userName}
                  </h2>
                  <p className="text-gray-600 flex items-center space-x-1 mt-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Miembro desde {formatDistanceToNow(new Date(profileUser?.createdAt), {
                        addSuffix: true,
                        locale: es
                      })}
                    </span>
                  </p>
                </div>

                {profileUser?.bio && (
                  <div>
                    <p className="text-gray-800">{profileUser.bio}</p>
                  </div>
                )}

                <div className="flex items-center space-x-6 pt-2">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-green-600" />
                    <span className="text-gray-900 font-medium">
                      {profileUser?._count?.posts || 0}
                    </span>
                    <span className="text-gray-600">
                      {profileUser?._count?.posts === 1 ? 'publicación' : 'publicaciones'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Publicaciones */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {isOwnProfile ? 'Mis publicaciones' : 'Publicaciones'}
          </h2>

          {profileUser?.posts?.length > 0 ? (
            profileUser.posts.map((post) => (
              <PostCard 
                key={post?.id} 
                post={post} 
                onUpdate={fetchProfile}
              />
            ))
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isOwnProfile ? 'No has publicado nada aún' : 'No hay publicaciones'}
                </h3>
                <p className="text-gray-600 mb-4">
                  {isOwnProfile 
                    ? '¡Comparte tu primera experiencia nutricional!' 
                    : 'Este usuario no ha compartido publicaciones aún.'
                  }
                </p>
                {isOwnProfile && (
                  <Link href="/nueva-publicacion">
                    <Button className="bg-green-600 hover:bg-green-700">
                      Crear mi primera publicación
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
