'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { 
  OnboardingData, 
  CompanyData, 
  ChannelsData, 
  GoalsData, 
  AIPrefsData,
  ONBOARDING_STEPS 
} from '../schemas'

interface OnboardingState {
  currentStep: number
  data: Partial<OnboardingData>
  isLoading: boolean
  errors: Record<string, string>
}

interface UseOnboardingReturn {
  // State
  currentStep: number
  data: Partial<OnboardingData>
  isLoading: boolean
  errors: Record<string, string>
  progress: number
  
  // Actions
  nextStep: () => void
  prevStep: () => void
  goToStep: (step: number) => void
  updateStepData: (stepData: Partial<OnboardingData>) => Promise<void>
  completeOnboarding: () => Promise<void>
  
  // Utilities
  isFirstStep: boolean
  isLastStep: boolean
  canProceed: boolean
  getStepInfo: () => typeof ONBOARDING_STEPS[number]
}

const STORAGE_KEY = 'ecommind_onboarding'

export function useOnboarding(): UseOnboardingReturn {
  const router = useRouter()
  
  const [state, setState] = useState<OnboardingState>({
    currentStep: 1,
    data: {},
    isLoading: false,
    errors: {},
  })

  // Load saved state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsedData = JSON.parse(saved)
        setState(prev => ({
          ...prev,
          currentStep: parsedData.currentStep || 1,
          data: parsedData.data || {},
        }))
      } catch (error) {
        console.warn('Failed to parse saved onboarding data:', error)
      }
    }
  }, [])

  // Save state to localStorage whenever it changes
  const saveToStorage = useCallback((newState: Partial<OnboardingState>) => {
    const dataToSave = {
      currentStep: newState.currentStep ?? state.currentStep,
      data: newState.data ?? state.data,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
  }, [state.currentStep, state.data])

  // Save step data to API and localStorage
  const updateStepData = useCallback(async (stepData: Partial<OnboardingData>) => {
    setState(prev => ({ ...prev, isLoading: true, errors: {} }))

    try {
      const newData = { ...state.data, ...stepData }
      
      // Save to API
      const response = await fetch('/api/onboarding/save-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: state.currentStep,
          data: stepData,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save step data')
      }

      // Update local state
      const newState = { data: newData }
      setState(prev => ({ ...prev, ...newState, isLoading: false }))
      saveToStorage(newState)

      // Track analytics
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'onboarding_step', {
          step: state.currentStep,
          step_name: ONBOARDING_STEPS[state.currentStep - 1]?.title,
        })
      }

    } catch (error) {
      console.error('Error saving step data:', error)
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        errors: { general: 'Erro ao salvar dados. Tente novamente.' }
      }))
      toast.error('Erro ao salvar dados. Tente novamente.')
    }
  }, [state.currentStep, state.data, saveToStorage])

  // Navigate to next step
  const nextStep = useCallback(() => {
    if (state.currentStep < ONBOARDING_STEPS.length) {
      const newStep = state.currentStep + 1
      const newState = { currentStep: newStep }
      setState(prev => ({ ...prev, ...newState }))
      saveToStorage(newState)
    }
  }, [state.currentStep, saveToStorage])

  // Navigate to previous step
  const prevStep = useCallback(() => {
    if (state.currentStep > 1) {
      const newStep = state.currentStep - 1
      const newState = { currentStep: newStep }
      setState(prev => ({ ...prev, ...newState }))
      saveToStorage(newState)
    }
  }, [state.currentStep, saveToStorage])

  // Navigate to specific step
  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= ONBOARDING_STEPS.length) {
      const newState = { currentStep: step }
      setState(prev => ({ ...prev, ...newState }))
      saveToStorage(newState)
    }
  }, [saveToStorage])

  // Complete onboarding
  const completeOnboarding = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }))

    try {
      const response = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            ...state.data,
            completedAt: new Date(),
            currentStep: ONBOARDING_STEPS.length,
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to complete onboarding')
      }

      // Track completion
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'onboarding_complete', {
          total_steps: ONBOARDING_STEPS.length,
        })
      }

      // Clear saved data
      localStorage.removeItem(STORAGE_KEY)

      // Show success message
      toast.success('Onboarding concluído com sucesso!')

      // Redirect to dashboard
      router.push('/dashboard')

    } catch (error) {
      console.error('Error completing onboarding:', error)
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        errors: { general: 'Erro ao finalizar onboarding. Tente novamente.' }
      }))
      toast.error('Erro ao finalizar onboarding. Tente novamente.')
    }
  }, [state.data, router])

  // Computed values
  const progress = (state.currentStep / ONBOARDING_STEPS.length) * 100
  const isFirstStep = state.currentStep === 1
  const isLastStep = state.currentStep === ONBOARDING_STEPS.length
  
  // Check if current step has required data to proceed
  const canProceed = useMemo(() => {
    switch (state.currentStep) {
      case 1: // Company
        const company = state.data.company as CompanyData
        return !!(company?.name && company?.segment && company?.size && company?.phone && company?.address?.city && company?.address?.state)

      case 2: // Channels
        const channels = state.data.channels as ChannelsData
        return !!(channels && Object.values(channels).some(value => value === true || (Array.isArray(value) && value.length > 0)))

      case 3: // Goals
        const goals = state.data.goals as GoalsData
        return !!(goals?.monthlyRevenue !== undefined && goals?.growthTarget !== undefined && goals?.priorities?.length > 0)

      case 4: // AI Prefs
        const aiPrefs = state.data.aiPrefs as AIPrefsData
        return !!(aiPrefs?.automationLevel && aiPrefs?.responseStyle && aiPrefs?.languages?.length > 0 && aiPrefs?.workingHours?.start && aiPrefs?.workingHours?.end)

      case 5: // Review
        return true

      default:
        return false
    }
  }, [state.currentStep, state.data])

  const getStepInfo = useCallback(() => {
    return ONBOARDING_STEPS[state.currentStep - 1]
  }, [state.currentStep])

  return {
    // State
    currentStep: state.currentStep,
    data: state.data,
    isLoading: state.isLoading,
    errors: state.errors,
    progress,
    
    // Actions
    nextStep,
    prevStep,
    goToStep,
    updateStepData,
    completeOnboarding,
    
    // Utilities
    isFirstStep,
    isLastStep,
    canProceed,
    getStepInfo,
  }
}
