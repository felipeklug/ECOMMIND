import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Test environment variables first
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({
        success: false,
        error: 'Missing Supabase environment variables',
        config: {
          url: supabaseUrl ? 'Set' : 'Missing',
          key: supabaseKey ? 'Set' : 'Missing'
        }
      }, { status: 500 })
    }

    const supabase = await createClient()

    // Test database connection with a simple query
    const { data: testData, error: dbError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)

    return NextResponse.json({
      success: true,
      message: 'Supabase connection test completed',
      database: {
        connected: !dbError,
        error: dbError?.message || null,
        details: dbError?.details || null,
        hint: dbError?.hint || null
      },
      config: {
        url: 'Set',
        key: 'Set',
        urlValue: supabaseUrl
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      details: 'Unexpected error testing Supabase'
    }, { status: 500 })
  }
}
