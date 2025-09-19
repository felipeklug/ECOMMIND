import type { Metadata } from 'next'
import { ConditionalLayout } from '@/components/layout/ConditionalLayout'
import { generateSiteMetadata, homepageStructuredData, productStructuredData } from '@/lib/seo/metadata'
import '../styles/globals.css'

export const metadata: Metadata = generateSiteMetadata({
  title: 'ECOMMIND - Inteligência Artificial para E-commerce',
  description: 'Transforme conversas em vendas automáticas com IA. Unifique WhatsApp, Mercado Livre, Shopee e mais. Teste grátis por 14 dias.',
  keywords: ['ecommerce', 'inteligência artificial', 'whatsapp business', 'mercado livre', 'shopee', 'automação de vendas'],
  ogImage: '/og-image.jpg'
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background font-inter antialiased">
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homepageStructuredData),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productStructuredData),
          }}
        />

        <ConditionalLayout>
          {children}
        </ConditionalLayout>
      </body>
    </html>
  )
}