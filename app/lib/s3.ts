
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { createS3Client, getBucketConfig } from "./aws-config"

const s3Client = createS3Client()
const { bucketName, folderPrefix } = getBucketConfig()

export async function uploadFile(buffer: Buffer, fileName: string): Promise<string> {
  if (!bucketName) {
    throw new Error('AWS_BUCKET_NAME not configured')
  }

  const key = `${folderPrefix}uploads/${Date.now()}-${fileName}`
  
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: buffer,
    ContentType: getContentType(fileName)
  })

  await s3Client.send(command)
  return key // Return the full S3 key (cloud_storage_path)
}

export async function downloadFile(key: string): Promise<string> {
  if (!bucketName) {
    throw new Error('AWS_BUCKET_NAME not configured')
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key
  })

  // Generate signed URL for download
  const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })
  return signedUrl
}

export async function deleteFile(key: string): Promise<void> {
  if (!bucketName) {
    throw new Error('AWS_BUCKET_NAME not configured')
  }

  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key
  })

  await s3Client.send(command)
}

export async function renameFile(oldKey: string, newKey: string): Promise<string> {
  // For S3, we need to copy and delete since there's no rename operation
  if (!bucketName) {
    throw new Error('AWS_BUCKET_NAME not configured')
  }

  // This would require additional implementation with CopyObjectCommand
  // For now, return the old key as we don't need renaming for this use case
  return oldKey
}

function getContentType(fileName: string): string {
  const extension = fileName.toLowerCase().split('.').pop()
  
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg'
    case 'png':
      return 'image/png'
    case 'webp':
      return 'image/webp'
    case 'mp4':
      return 'video/mp4'
    case 'mov':
      return 'video/quicktime'
    case 'webm':
      return 'video/webm'
    default:
      return 'application/octet-stream'
  }
}
