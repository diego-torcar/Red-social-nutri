
import { PerfilClient } from '@/components/perfil-client'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: {
    userId: string
  }
}

export default function PerfilPage({ params }: PageProps) {
  return <PerfilClient userId={params.userId} />
}
