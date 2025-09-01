
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react'

interface MediaGalleryProps {
  mediaUrls: string[]
  mediaTypes: string[]
}

export function MediaGallery({ mediaUrls, mediaTypes }: MediaGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [videoPlaying, setVideoPlaying] = useState<Record<number, boolean>>({})

  if (!mediaUrls?.length || !mediaTypes?.length) {
    return null
  }

  const hasMultiple = mediaUrls.length > 1

  const nextMedia = () => {
    setCurrentIndex((prev) => (prev + 1) % mediaUrls.length)
  }

  const prevMedia = () => {
    setCurrentIndex((prev) => (prev - 1 + mediaUrls.length) % mediaUrls.length)
  }

  const toggleVideo = (index: number) => {
    setVideoPlaying(prev => ({
      ...prev,
      [index]: !prev[index]
    }))
  }

  const currentMediaType = mediaTypes[currentIndex]
  const currentMediaUrl = mediaUrls[currentIndex]
  const isVideo = currentMediaType === 'video'

  return (
    <div className="mt-3">
      <Card className="overflow-hidden">
        <div className="relative">
          {/* Contenedor principal de media */}
          <div className="relative aspect-square bg-gray-100">
            {isVideo ? (
              <div className="relative w-full h-full">
                <video
                  src={currentMediaUrl}
                  className="w-full h-full object-cover"
                  controls={false}
                  loop
                  muted
                  autoPlay={videoPlaying[currentIndex]}
                  onEnded={() => setVideoPlaying(prev => ({ ...prev, [currentIndex]: false }))}
                />
                
                {/* Overlay de control de video */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white border-none"
                    onClick={() => toggleVideo(currentIndex)}
                  >
                    {videoPlaying[currentIndex] ? (
                      <Pause className="h-8 w-8" />
                    ) : (
                      <Play className="h-8 w-8" />
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full">
                <Image
                  src={currentMediaUrl}
                  alt="Imagen de la publicación"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            )}
          </div>

          {/* Controles de navegación */}
          {hasMultiple && (
            <>
              <Button
                variant="secondary"
                size="sm"
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100"
                onClick={prevMedia}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Button
                variant="secondary"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100"
                onClick={nextMedia}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              {/* Indicadores de posición */}
              <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-1">
                {mediaUrls.map((_, index) => (
                  <button
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                    onClick={() => setCurrentIndex(index)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Contador */}
          {hasMultiple && (
            <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
              {currentIndex + 1} / {mediaUrls.length}
            </div>
          )}
        </div>

        {/* Miniaturas para navegación rápida */}
        {hasMultiple && (
          <div className="p-3 bg-gray-50">
            <div className="flex space-x-2 overflow-x-auto">
              {mediaUrls.map((url, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`flex-shrink-0 relative w-12 h-12 rounded-lg overflow-hidden border-2 transition-colors ${
                    index === currentIndex ? 'border-green-500' : 'border-gray-200'
                  }`}
                >
                  {mediaTypes[index] === 'video' ? (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <Play className="h-4 w-4 text-gray-500" />
                    </div>
                  ) : (
                    <Image
                      src={url}
                      alt={`Miniatura ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
