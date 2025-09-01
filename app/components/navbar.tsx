
'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, User, PlusCircle, Settings, LogOut, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  if (!session?.user) {
    return null
  }

  const navItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/nueva-publicacion', label: 'Publicar', icon: PlusCircle },
    { href: `/perfil/${(session.user as any)?.id}`, label: 'Perfil', icon: User }
  ]

  // Agregar panel admin solo para administradores
  if ((session.user as any)?.isAdmin) {
    navItems.push({ href: '/admin', label: 'Admin', icon: Settings })
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-green-600" />
            <span className="font-semibold text-lg text-gray-900">
              Comunidad Nutrición
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navItems?.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={`flex items-center space-x-2 ${
                      isActive ? 'bg-green-600 hover:bg-green-700' : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              )
            })}
            
            <Button
              variant="ghost"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Salir</span>
            </Button>
          </div>

          {/* Mobile menu */}
          <div className="md:hidden flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden pb-3">
          <div className="flex items-center justify-around">
            {navItems?.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`flex flex-col items-center space-y-1 h-auto py-2 px-3 ${
                      isActive ? 'bg-green-600 hover:bg-green-700' : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{item.label}</span>
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
