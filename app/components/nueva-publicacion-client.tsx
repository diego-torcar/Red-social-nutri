
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Send, ArrowLeft, ImageIcon } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { MediaUpload } from '@/components/media-upload'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

export function NuevaPublicacionClient() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [mediaUrls, setMediaUrls] = useState<string[]>([])
  const [mediaTypes, setMediaTypes] = useState<string[]>([])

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
  }, [session, status, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content?.trim() && mediaUrls.length === 0) {
      toast.error('Por favor escribe algo o sube una imagen/video para compartir')
      return
    }

    try {
      setLoading(true)
      
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: content.trim(),
          mediaUrls,
          mediaTypes
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(data.message || 'Publicación creada exitosamente')
        setContent('')
        setMediaUrls([])
        setMediaTypes([])
        router.push('/')
      } else {
        toast.error(data.error || 'Error al crear publicación')
      }
    } catch (error) {
      console.error('Error al crear publicación:', error)
      toast.error('Error al crear publicación')
    } finally {
      setLoading(false)
    }
  }

  const handleMediaChange = (urls: string[], types: string[]) => {
    setMediaUrls(urls)
    setMediaTypes(types)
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

  const maxLength = 1000
  const remainingChars = maxLength - (content?.length || 0)

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Compartir mi progreso
          </h1>
        </div>

        {/* Formulario */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">
              Nueva Publicación
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Comparte tu experiencia, logros, desafíos o cualquier parte de tu proceso nutricional
            </p>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="content" className="text-gray-700">
                  ¿Qué quieres compartir hoy?
                </Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Ejemplo: ¡Hoy cumplí una semana siguiendo mi plan nutricional! Me siento con más energía y he notado cambios positivos. Aunque el fin de semana fue desafiante, logré mantenerme enfocada..."
                  className="min-h-[200px] resize-none"
                  maxLength={maxLength}
                  disabled={loading}
                />
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">
                    Sé auténtica y positiva. Tu experiencia puede inspirar a otros.
                  </span>
                  <span className={`${remainingChars < 50 ? 'text-red-500' : 'text-gray-500'}`}>
                    {remainingChars} caracteres restantes
                  </span>
                </div>
              </div>

              {/* Componente de subida de media */}
              <div className="space-y-2">
                <Label className="text-gray-700 flex items-center space-x-2">
                  <ImageIcon className="h-4 w-4" />
                  <span>Fotos y videos (opcional)</span>
                </Label>
                <MediaUpload onMediaChange={handleMediaChange} maxFiles={4} />
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-green-800 text-sm">
                  💚 <strong>Recuerda:</strong> Este es un espacio seguro para compartir tu proceso. 
                  Todos estamos aquí para apoyarnos mutuamente en nuestro camino hacia una mejor nutrición.
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  type="submit"
                  disabled={(!content?.trim() && mediaUrls.length === 0) || loading || remainingChars < 0}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Publicar
                    </>
                  )}
                </Button>
                
                <Link href="/">
                  <Button type="button" variant="outline" disabled={loading}>
                    Cancelar
                  </Button>
                </Link>
              </div>
            </CardContent>
          </form>
        </Card>

        {/* Consejos */}
        <Card className="mt-6 bg-blue-50">
          <CardContent className="p-6">
            <h3 className="font-semibold text-blue-900 mb-3">
              💡 Consejos para tu publicación
            </h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Comparte tanto logros como desafíos - ambos son valiosos</li>
              <li>• Describe cómo te sientes física y emocionalmente</li>
              <li>• Menciona estrategias que te han funcionado</li>
              <li>• Haz preguntas si necesitas apoyo o consejos</li>
              <li>• Celebra los pequeños cambios - son importantes</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
