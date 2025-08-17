/**
 * Sign Up Page - ECOMMIND Design System
 */

import { Metadata } from 'next';
import { SignUpForm } from '@/features/auth/components/SignUpForm';

export const metadata: Metadata = {
  title: 'Criar Conta - ECOMMIND',
  description: 'Crie sua conta ECOMMIND e comece seu trial gratuito de 14 dias. Transforme seus dados de e-commerce em insights acionáveis.',
};

export default function SignUpPage() {
  const handleSignUp = async (data: { 
    name: string; 
    email: string; 
    password: string; 
    company: string; 
  }) => {
    // TODO: Implement actual sign-up logic with Stripe trial
    console.log('Sign up attempt:', { 
      name: data.name, 
      email: data.email, 
      company: data.company 
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // For now, just redirect to onboarding
    window.location.href = '/onboarding';
  };

  return <SignUpForm onSubmit={handleSignUp} />;
}
