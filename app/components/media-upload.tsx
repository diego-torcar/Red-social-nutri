
'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, X, Image, Video, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface MediaFile {
  id: string
  file: File
  preview: string
  type: 'image' | 'video'
  uploading?: boolean
  cloud_storage_path?: string
}

interface MediaUploadProps {
  onMediaChange: (mediaUrls: string[], mediaTypes: string[]) => void
  maxFiles?: number
}

export function MediaUpload({ onMediaChange, maxFiles = 4 }: MediaUploadProps) {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    if (mediaFiles.length + files.length > maxFiles) {
      toast.error(`Máximo ${maxFiles} archivos permitidos`)
      return
    }

    // Validar cada archivo antes de procesarlo
    for (const file of files) {
      // Validar tipo de archivo
      const allowedTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/webp',
        'video/mp4', 'video/mov', 'video/quicktime', 'video/webm'
      ]
      
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: Tipo de archivo no permitido`)
        return
      }

      // Validar tamaño (límites ajustados para Vercel)
      const maxSize = file.type.startsWith('video/') ? 10 * 1024 * 1024 : 5 * 1024 * 1024 // 10MB videos, 5MB images
      if (file.size > maxSize) {
        toast.error(`${file.name}: Archivo demasiado grande. Máximo ${file.type.startsWith('video/') ? '10MB' : '5MB'}`)
        return
      }
    }

    const newFiles: MediaFile[] = files.map(file => {
      const id = Math.random().toString(36).substring(7)
      const type = file.type.startsWith('video/') ? 'video' : 'image'
      const preview = URL.createObjectURL(file)

      return { id, file, preview, type }
    })

    setMediaFiles(prev => [...prev, ...newFiles])
    
    // Iniciar subida automáticamente
    newFiles.forEach(mediaFile => uploadFile(mediaFile))
  }

  const uploadFile = async (mediaFile: MediaFile) => {
    try {
      setMediaFiles(prev => 
        prev.map(f => f.id === mediaFile.id ? { ...f, uploading: true } : f)
      )

      const formData = new FormData()
      formData.append('file', mediaFile.file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al subir archivo')
      }

      const result = await response.json()
      
      setMediaFiles(prev => 
        prev.map(f => f.id === mediaFile.id ? { 
          ...f, 
          uploading: false, 
          cloud_storage_path: result.cloud_storage_path 
        } : f)
      )

      // Actualizar los arrays de URLs y tipos
      updateMediaArrays()

    } catch (error) {
      console.error('Error uploading file:', error)
      toast.error(error instanceof Error ? error.message : 'Error al subir archivo')
      
      // Remover archivo que falló
      setMediaFiles(prev => prev.filter(f => f.id !== mediaFile.id))
    }
  }

  const updateMediaArrays = () => {
    setTimeout(() => {
      setMediaFiles(current => {
        const completedFiles = current.filter(f => f.cloud_storage_path && !f.uploading)
        const mediaUrls = completedFiles.map(f => f.cloud_storage_path!)
        const mediaTypes = completedFiles.map(f => f.type)
        
        onMediaChange(mediaUrls, mediaTypes)
        return current
      })
    }, 100)
  }

  const removeFile = (id: string) => {
    setMediaFiles(prev => {
      const updated = prev.filter(f => f.id !== id)
      
      // Actualizar arrays después de remover
      const mediaUrls = updated.filter(f => f.cloud_storage_path).map(f => f.cloud_storage_path!)
      const mediaTypes = updated.filter(f => f.cloud_storage_path).map(f => f.type)
      onMediaChange(mediaUrls, mediaTypes)
      
      return updated
    })
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    const files = Array.from(event.dataTransfer.files)
    
    if (files.length === 0) return

    // Simular input file change
    const input = fileInputRef.current
    if (input) {
      const dt = new DataTransfer()
      files.forEach(file => dt.items.add(file))
      input.files = dt.files
      handleFileSelect({ target: input } as any)
    }
  }

  return (
    <div className="space-y-4">
      {/* Área de upload */}
      <Card
        className="border-2 border-dashed border-gray-300 hover:border-green-400 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <Upload className="h-10 w-10 text-gray-400 mb-3" />
          <p className="text-sm text-gray-600 mb-2">
            Arrastra archivos aquí o haz clic para seleccionar
          </p>
          <p className="text-xs text-gray-500">
            Fotos: JPG, PNG, WebP (máx. 5MB) | Videos: MP4, MOV, WebM (máx. 10MB)
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Máximo {maxFiles} archivos
          </p>
        </CardContent>
      </Card>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Vista previa de archivos */}
      {mediaFiles.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {mediaFiles.map((mediaFile) => (
            <Card key={mediaFile.id} className="relative">
              <CardContent className="p-2">
                <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  {mediaFile.type === 'image' ? (
                    <img
                      src={mediaFile.preview}
                      alt="Vista previa"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Video className="h-8 w-8 text-gray-500" />
                      <span className="ml-2 text-sm text-gray-600">Video</span>
                    </div>
                  )}
                  
                  {/* Overlay de carga */}
                  {mediaFile.uploading && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 text-white animate-spin" />
                    </div>
                  )}
                  
                  {/* Botón de eliminar */}
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-1 right-1 h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFile(mediaFile.id)
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                  
                  {/* Indicador de tipo */}
                  <div className="absolute bottom-1 left-1">
                    {mediaFile.type === 'image' ? (
                      <Image className="h-4 w-4 text-white drop-shadow-lg" />
                    ) : (
                      <Video className="h-4 w-4 text-white drop-shadow-lg" />
                    )}
                  </div>
                </div>
                
                <p className="text-xs text-gray-600 mt-2 truncate">
                  {mediaFile.file.name}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
