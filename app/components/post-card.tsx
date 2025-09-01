
'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { Heart, MessageCircle, User, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { MediaGallery } from '@/components/media-gallery'
import { toast } from 'react-hot-toast'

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

interface PostCardProps {
  post: Post
  onUpdate?: () => void
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const { data: session } = useSession()
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)

  const currentUserId = (session?.user as any)?.id
  const isLiked = post?.likes?.some((like) => like?.user?.id === currentUserId) || false
  const userName = post?.user?.fullName || post?.user?.name || 'Usuario'

  const handleLike = async () => {
    if (!session?.user) return

    try {
      setLoading(true)
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: 'POST',
      })

      if (response.ok) {
        onUpdate?.()
      } else {
        const error = await response.json()
        toast.error(error?.error || 'Error al procesar like')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al procesar like')
    } finally {
      setLoading(false)
    }
  }

  const handleComment = async () => {
    if (!session?.user || !newComment?.trim()) return

    try {
      setLoading(true)
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment.trim() })
      })

      if (response.ok) {
        setNewComment('')
        onUpdate?.()
        toast.success('Comentario agregado')
      } else {
        const error = await response.json()
        toast.error(error?.error || 'Error al agregar comentario')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al agregar comentario')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full shadow-sm hover:shadow-md transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
            <User className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-gray-900">{userName}</h3>
            <p className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(post?.createdAt), {
                addSuffix: true,
                locale: es
              })}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {post?.content && (
          <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </p>
        )}
        
        {/* Galería de media */}
        <MediaGallery 
          mediaUrls={post?.mediaUrls || []} 
          mediaTypes={post?.mediaTypes || []} 
        />
      </CardContent>

      <CardFooter className="flex flex-col space-y-3">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={loading || !session?.user}
              className={`flex items-center space-x-1 ${
                isLiked ? 'text-red-600 hover:text-red-700' : 'text-gray-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post?._count?.likes || 0}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1 text-gray-600"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{post?._count?.comments || 0}</span>
            </Button>
          </div>
        </div>

        {showComments && (
          <div className="w-full space-y-3">
            {/* Formulario para nuevo comentario */}
            {session?.user && (
              <div className="flex space-x-2">
                <Textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe un comentario..."
                  className="flex-1 min-h-[60px] resize-none"
                  maxLength={500}
                />
                <Button
                  onClick={handleComment}
                  disabled={!newComment?.trim() || loading}
                  size="sm"
                  className="self-end bg-green-600 hover:bg-green-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Lista de comentarios */}
            <div className="space-y-2">
              {post?.comments?.map((comment) => (
                <div
                  key={comment?.id}
                  className="p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <div className="flex items-center justify-center w-6 h-6 bg-green-100 rounded-full">
                      <User className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="font-medium text-sm text-gray-900">
                      {comment?.user?.fullName || comment?.user?.name || 'Usuario'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(comment?.createdAt), {
                        addSuffix: true,
                        locale: es
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 ml-8 whitespace-pre-wrap">
                    {comment?.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  )
}
