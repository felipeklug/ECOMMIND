import { NextRequest, NextResponse } from 'next/server'
import { saveStepSchema } from '@/features/onboarding/schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validatedData = saveStepSchema.parse(body)
    
    // In a real app, you would save to database
    // For now, we'll just simulate a successful save
    console.log('Saving onboarding step:', validatedData)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Mock response
    const response = {
      success: true,
      step: validatedData.step,
      message: 'Step data saved successfully',
      timestamp: new Date().toISOString(),
    }
    
    return NextResponse.json(response, { status: 200 })
    
  } catch (error) {
    console.error('Error saving onboarding step:', error)
    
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
      message: 'Use POST to save onboarding step data' 
    },
    { status: 405 }
  )
}
