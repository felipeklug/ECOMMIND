/**
 * Sign In Page - ECOMMIND Design System
 */

import { Metadata } from 'next';
import { SignInForm } from '@/features/auth/components/SignInForm';

export const metadata: Metadata = {
  title: 'Entrar - ECOMMIND',
  description: 'Acesse sua conta ECOMMIND e transforme seus dados de e-commerce em insights acionáveis.',
};

export default function SignInPage() {
  const handleSignIn = async (data: { email: string; password: string }) => {
    // TODO: Implement actual sign-in logic
    console.log('Sign in attempt:', { email: data.email });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For now, just redirect to dashboard
    window.location.href = '/dashboard';
  };

  return <SignInForm onSubmit={handleSignIn} />;
}
