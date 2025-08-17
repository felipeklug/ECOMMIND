/**
 * Reset Password Page - ECOMMIND Design System
 */

import { Metadata } from 'next';
import { ResetForm } from '@/features/auth/components/ResetForm';

export const metadata: Metadata = {
  title: 'Redefinir Senha - ECOMMIND',
  description: 'Redefinir sua senha da conta ECOMMIND. Digite seu email para receber as instruções.',
};

export default function ResetPage() {
  const handleReset = async (data: { email: string }) => {
    // TODO: Implement actual password reset logic
    console.log('Password reset attempt:', { email: data.email });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // The form will show success state automatically
  };

  return <ResetForm onSubmit={handleReset} />;
}
