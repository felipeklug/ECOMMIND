import { NextRequest, NextResponse } from 'next/server'
import { completeOnboardingSchema } from '@/features/onboarding/schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const validatedData = completeOnboardingSchema.parse(body)

    // In a real app, you would:
    // 1. Save complete onboarding data to database
    // 2. Create user profile
    // 3. Initialize dashboard data
    // 4. Send welcome email
    // 5. Set up initial integrations

    console.log('Completing onboarding:', validatedData)

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Mock response with user data
    const response = {
      success: true,
      message: 'Onboarding completed successfully',
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        company: validatedData.data.company,
        onboardingCompletedAt: new Date().toISOString(),
        dashboardUrl: '/dashboard',
      },
      nextSteps: [
        {
          id: 'connect_whatsapp',
          title: 'Conectar WhatsApp Business',
          description: 'Configure sua conta do WhatsApp Business',
          priority: 'high',
          estimatedTime: '5 minutos',
        },
        {
          id: 'import_products',
          title: 'Importar Produtos',
          description: 'Sincronize seus produtos dos marketplaces',
          priority: 'high',
          estimatedTime: '10 minutos',
        },
        {
          id: 'setup_alerts',
          title: 'Configurar Alertas',
          description: 'Personalize suas notificações',
          priority: 'medium',
          estimatedTime: '3 minutos',
        },
      ],
      timestamp: new Date().toISOString(),
    }

    return NextResponse.json(response, { status: 200 })

  } catch (error) {
    console.error('Error completing onboarding:', error)

    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: error.message
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: 'Use POST to complete onboarding'
    },
    { status: 405 }
  )
}
