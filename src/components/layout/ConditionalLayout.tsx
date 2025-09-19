'use client'

import { usePathname } from 'next/navigation'
import { HeaderSite } from '@/components/site/HeaderSite'
import { FooterSite } from '@/components/site/FooterSite'

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()

  // Rotas que não devem mostrar header/footer do site público
  const excludedRoutes = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset',
    '/app' // Rotas da aplicação usam AppShell
  ]
  const isExcludedRoute = excludedRoutes.some(route => pathname.startsWith(route))

  if (isExcludedRoute) {
    return <>{children}</>
  }

  return (
    <>
      <HeaderSite />
      <main>
        {children}
      </main>
      <FooterSite />
    </>
  )
}
