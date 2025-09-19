'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useOnboarding } from '../hooks/useOnboarding'
import { ONBOARDING_STEPS } from '../schemas'
import { StepCompany } from './StepCompany'
import { StepChannels } from './StepChannels'
import { StepGoals } from './StepGoals'
import { StepAIPrefs } from './StepAIPrefs'
import { StepReview } from './StepReview'

const stepComponents = {
  1: StepCompany,
  2: StepChannels,
  3: StepGoals,
  4: StepAIPrefs,
  5: StepReview,
}

export function OnboardingShell() {
  const {
    currentStep,
    progress,
    isLoading,
    isFirstStep,
    isLastStep,
    canProceed,
    nextStep,
    prevStep,
    getStepInfo,
    completeOnboarding,
  } = useOnboarding()

  const stepInfo = getStepInfo()
  const StepComponent = stepComponents[currentStep as keyof typeof stepComponents]

  const handleNext = () => {
    if (isLastStep) {
      completeOnboarding()
    } else {
      nextStep()
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="p-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Logo and Back */}
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3 py-2 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl text-white hover:bg-black/60 transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Voltar</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="text-white font-bold text-lg">ECOMMIND</span>
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-white/10 text-white border-white/20">
              {currentStep} de {ONBOARDING_STEPS.length}
            </Badge>
            <div className="w-32">
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col p-6">
          {/* Step Header */}
          <motion.div
            key={`header-${currentStep}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl font-black text-white mb-2">
              {stepInfo.title}
            </h1>
            <p className="text-gray-400 text-lg">
              {stepInfo.description}
            </p>
          </motion.div>

          {/* Step Content */}
          <div className="flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1"
              >
                {StepComponent && <StepComponent />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="flex items-center justify-between pt-8 border-t border-white/10"
          >
            <Button
              variant="ghost"
              onClick={prevStep}
              disabled={isFirstStep || isLoading}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            <div className="flex items-center gap-2">
              {ONBOARDING_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index + 1 === currentStep
                      ? 'bg-purple-500 w-8'
                      : index + 1 < currentStep
                      ? 'bg-green-500'
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              disabled={!canProceed || isLoading}
              className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 text-white border-0"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              ) : isLastStep ? (
                <Check className="w-4 h-4 mr-2" />
              ) : (
                <ArrowRight className="w-4 h-4 mr-2" />
              )}
              {isLastStep ? 'Finalizar' : 'Próximo'}
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
