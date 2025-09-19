import type { Metadata } from 'next'

interface SiteMetadataProps {
  title?: string
  description?: string
  keywords?: string[]
  ogImage?: string
  noIndex?: boolean
  canonical?: string
}

const defaultMetadata = {
  title: 'ECOMMIND - Inteligência Artificial para E-commerce',
  description: 'Transforme conversas em vendas automáticas com IA. Unifique WhatsApp, Mercado Livre, Shopee e mais. Teste grátis por 14 dias.',
  keywords: [
    'ecommerce',
    'inteligência artificial',
    'whatsapp business',
    'mercado livre',
    'shopee',
    'automação de vendas',
    'chatbot',
    'atendimento automatizado',
    'gestão de estoque',
    'analytics ecommerce'
  ],
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://ecommind.com.br',
  ogImage: '/og-image.jpg'
}

export function generateSiteMetadata({
  title,
  description,
  keywords = [],
  ogImage,
  noIndex = false,
  canonical
}: SiteMetadataProps = {}): Metadata {
  const metaTitle = title || defaultMetadata.title
  const metaDescription = description || defaultMetadata.description
  const metaKeywords = [...defaultMetadata.keywords, ...keywords]
  const metaOgImage = ogImage || defaultMetadata.ogImage
  const fullOgImageUrl = metaOgImage.startsWith('http') 
    ? metaOgImage 
    : `${defaultMetadata.siteUrl}${metaOgImage}`

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: metaKeywords.join(', '),
    authors: [{ name: 'ECOMMIND Team' }],
    creator: 'ECOMMIND',
    publisher: 'ECOMMIND',
    robots: noIndex ? 'noindex,nofollow' : 'index,follow',
    
    // Open Graph
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: canonical || defaultMetadata.siteUrl,
      title: metaTitle,
      description: metaDescription,
      siteName: 'ECOMMIND',
      images: [
        {
          url: fullOgImageUrl,
          width: 1200,
          height: 630,
          alt: metaTitle,
        },
      ],
    },

    // Twitter
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [fullOgImageUrl],
      creator: '@ecommind',
      site: '@ecommind',
    },

    // Additional meta tags
    other: {
      'theme-color': '#8b5cf6',
      'msapplication-TileColor': '#8b5cf6',
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
    },

    // Canonical URL
    alternates: canonical ? {
      canonical: canonical
    } : undefined,

    // Verification
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      yahoo: process.env.YAHOO_VERIFICATION,
    },
  }
}

// Structured Data for Homepage
export const homepageStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ECOMMIND',
  description: defaultMetadata.description,
  url: defaultMetadata.siteUrl,
  logo: `${defaultMetadata.siteUrl}/logo.png`,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+55-11-9999-9999',
    contactType: 'customer service',
    availableLanguage: 'Portuguese'
  },
  sameAs: [
    'https://instagram.com/ecommind',
    'https://linkedin.com/company/ecommind',
    'https://twitter.com/ecommind'
  ],
  offers: {
    '@type': 'Offer',
    description: 'Plataforma de IA para E-commerce',
    price: '0',
    priceCurrency: 'BRL',
    availability: 'https://schema.org/InStock',
    validFrom: new Date().toISOString(),
  }
}

// Product structured data
export const productStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'ECOMMIND',
  description: defaultMetadata.description,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'BRL',
    availability: 'https://schema.org/InStock',
    priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    reviewCount: '150',
    bestRating: '5',
    worstRating: '1'
  }
}

// FAQ structured data
export const faqStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Como funciona o teste grátis?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Oferecemos 14 dias de teste grátis com acesso completo a todas as funcionalidades. Não é necessário cartão de crédito para começar.'
      }
    },
    {
      '@type': 'Question',
      name: 'Quais integrações estão disponíveis?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Integramos com WhatsApp Business, Mercado Livre, Shopee, Bling ERP, e-mail e muito mais. Novas integrações são adicionadas regularmente.'
      }
    },
    {
      '@type': 'Question',
      name: 'É seguro usar a ECOMMIND?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sim, utilizamos criptografia de ponta a ponta, certificação SSL e somos totalmente compatíveis com a LGPD. Seus dados estão seguros conosco.'
      }
    }
  ]
}
