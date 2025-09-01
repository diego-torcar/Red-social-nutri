
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { uploadFile } from '@/lib/s3'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Verificar si el usuario está aprobado (excepto admins)
    if (!(session.user as any)?.isApproved && !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Usuario no aprobado' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    
    if (!file) {
      return NextResponse.json({ error: 'No se recibió ningún archivo' }, { status: 400 })
    }

    // Validar tipo de archivo
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/webp',
      'video/mp4', 'video/mov', 'video/quicktime', 'video/webm'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Tipo de archivo no permitido. Solo se permiten imágenes (JPG, PNG, WebP) y videos (MP4, MOV, WebM)' 
      }, { status: 400 })
    }

    // Validar tamaño de archivo (límites ajustados para Vercel)
    const maxSize = file.type.startsWith('video/') ? 10 * 1024 * 1024 : 5 * 1024 * 1024 // 10MB videos, 5MB images
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: `Archivo demasiado grande. Máximo ${file.type.startsWith('video/') ? '10MB' : '5MB'}` 
      }, { status: 400 })
    }

    // Verificar configuración AWS
    if (!process.env.AWS_BUCKET_NAME || !process.env.AWS_ACCESS_KEY_ID) {
      return NextResponse.json({ 
        error: 'Configuración AWS S3 no encontrada. Por favor configura las variables de entorno.' 
      }, { status: 500 })
    }

    // Convertir a Buffer
    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Subir a S3
    const cloud_storage_path = await uploadFile(buffer, file.name)
    
    return NextResponse.json({ 
      success: true, 
      cloud_storage_path,
      mediaType: file.type.startsWith('video/') ? 'video' : 'image'
    })

  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json({ 
      error: 'Error interno del servidor al subir archivo' 
    }, { status: 500 })
  }
}
