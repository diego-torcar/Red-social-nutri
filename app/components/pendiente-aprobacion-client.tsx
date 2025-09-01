
'use client'

import { useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Clock, Heart, LogOut } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function PendienteAprobacionClient() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return

    // Si no hay sesión, redirigir a login
    if (!session?.user) {
      router.push('/login')
      return
    }

    // Si el usuario ya está aprobado o es admin, redirigir al home
    if ((session.user as any)?.isApproved || (session.user as any)?.isAdmin) {
      router.push('/')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Cuenta Pendiente de Aprobación
          </h1>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-gray-900 flex items-center justify-center space-x-2">
              <Heart className="h-6 w-6 text-green-600" />
              <span>Comunidad Nutrición</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="text-center space-y-6">
            <div className="space-y-3">
              <p className="text-gray-700 text-lg">
                ¡Gracias por unirte a nuestra comunidad!
              </p>
              <p className="text-gray-600">
                Tu cuenta ha sido creada exitosamente y está pendiente de aprobación 
                por nuestro equipo de administradores.
              </p>
              <p className="text-gray-600">
                Esto nos ayuda a mantener un ambiente seguro y acogedor para 
                compartir nuestros procesos nutricionales.
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-green-800 font-medium">
                📧 Te notificaremos por correo cuando tu cuenta sea aprobada
              </p>
            </div>

            <div className="space-y-3 pt-4">
              <p className="text-sm text-gray-500">
                Mientras tanto, puedes cerrar sesión y volver más tarde
              </p>
              
              <Button
                onClick={() => signOut({ callbackUrl: '/login' })}
                variant="outline"
                className="w-full flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Cerrar Sesión</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Información adicional */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            ¿Tienes preguntas? Puedes contactar a nuestro equipo de soporte
          </p>
        </div>
      </div>
    </div>
  )
}
