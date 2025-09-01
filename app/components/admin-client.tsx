
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { Shield, Users, Clock, CheckCircle, XCircle, Mail, Phone, ArrowLeft, RefreshCw } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

interface PendingUser {
  id: string
  fullName: string | null
  email: string
  phone: string | null
  createdAt: string
}

export function AdminClient() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([])
  const [loading, setLoading] = useState(true)
  const [processingUserId, setProcessingUserId] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session?.user) {
      router.push('/login')
      return
    }

    // Solo administradores pueden acceder
    if (!(session.user as any)?.isAdmin) {
      router.push('/')
      return
    }

    fetchPendingUsers()
  }, [session, status, router])

  const fetchPendingUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/users/pending')
      
      if (response.ok) {
        const data = await response.json()
        setPendingUsers(data?.users || [])
      }
    } catch (error) {
      console.error('Error al cargar usuarios pendientes:', error)
      toast.error('Error al cargar usuarios pendientes')
    } finally {
      setLoading(false)
    }
  }

  const handleUserApproval = async (userId: string, approved: boolean) => {
    try {
      setProcessingUserId(userId)
      
      const response = await fetch('/api/users/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, approved })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(data.message)
        // Remover usuario de la lista
        setPendingUsers(prev => prev?.filter(user => user?.id !== userId))
      } else {
        toast.error(data.error || 'Error al procesar solicitud')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al procesar solicitud')
    } finally {
      setProcessingUserId(null)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-1/4"></div>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!session?.user || !(session.user as any)?.isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
                <Shield className="h-8 w-8 text-blue-600" />
                <span>Panel de Administración</span>
              </h1>
              <p className="text-gray-600 mt-1">
                Gestiona las solicitudes de registro de nuevos miembros
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            onClick={fetchPendingUsers}
            disabled={loading}
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </Button>
        </div>

        {/* Estadísticas */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Solicitudes Pendientes
                  </h3>
                  <p className="text-gray-600">
                    Usuarios esperando aprobación para unirse a la comunidad
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {pendingUsers?.length || 0}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Lista de usuarios pendientes */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Users className="h-6 w-6 text-green-600" />
            <span>Solicitudes de Registro</span>
          </h2>

          {pendingUsers?.length > 0 ? (
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <Card key={user?.id} className="shadow-md hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full flex-shrink-0">
                            <Users className="w-6 h-6 text-green-600" />
                          </div>
                          
                          <div className="flex-1 space-y-2">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {user?.fullName || 'Usuario'}
                              </h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <div className="flex items-center space-x-1">
                                  <Mail className="w-4 h-4" />
                                  <span>{user?.email}</span>
                                </div>
                                {user?.phone && (
                                  <div className="flex items-center space-x-1">
                                    <Phone className="w-4 h-4" />
                                    <span>{user.phone}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-500">
                                Registrado {formatDistanceToNow(new Date(user?.createdAt), {
                                  addSuffix: true,
                                  locale: es
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center space-x-3 ml-4">
                        <Button
                          onClick={() => handleUserApproval(user?.id, true)}
                          disabled={processingUserId === user?.id}
                          className="bg-green-600 hover:bg-green-700 flex items-center space-x-1"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Aprobar</span>
                        </Button>
                        
                        <Button
                          onClick={() => handleUserApproval(user?.id, false)}
                          disabled={processingUserId === user?.id}
                          variant="destructive"
                          className="flex items-center space-x-1"
                          size="sm"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Rechazar</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  ¡Todo al día!
                </h3>
                <p className="text-gray-600 mb-4">
                  No hay solicitudes de registro pendientes en este momento.
                </p>
                <p className="text-sm text-gray-500">
                  Las nuevas solicitudes aparecerán aquí automáticamente
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
