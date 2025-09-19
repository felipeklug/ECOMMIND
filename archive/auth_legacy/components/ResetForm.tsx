/**
 * Reset Form Component - ECOMMIND Design System
 * Premium password reset form
 */

'use client';

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthForm } from "./AuthForm";

export interface ResetFormProps {
  onSubmit?: (data: { email: string }) => void | Promise<void>;
}

export function ResetForm({ onSubmit }: ResetFormProps) {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await onSubmit?.({ email });
      setIsSuccess(true);
    } catch (error) {
      setErrors({ submit: 'Erro ao enviar email. Tente novamente.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    setEmail(value);
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
  };

  if (isSuccess) {
    return (
      <AuthForm
        mode="reset"
        title="Email enviado!"
        subtitle="Verifique sua caixa de entrada"
        footer={
          <div>
            <Link href="/auth/signin" className="text-primary-400 hover:text-primary-300 font-medium">
              Voltar para o login
            </Link>
          </div>
        }
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          
          <div className="space-y-2">
            <p className="text-foreground">
              Enviamos as instruções para redefinir sua senha para:
            </p>
            <p className="font-medium text-primary-400">
              {email}
            </p>
          </div>

          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              Não recebeu o email? Verifique sua pasta de spam ou tente novamente.
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSuccess(false)}
              className="text-primary-400 hover:text-primary-300"
            >
              Tentar outro email
            </Button>
          </div>
        </motion.div>
      </AuthForm>
    );
  }

  return (
    <AuthForm
      mode="reset"
      title="Redefinir senha"
      subtitle="Digite seu email para receber as instruções"
      footer={
        <div>
          Lembrou da senha?{' '}
          <Link href="/auth/signin" className="text-primary-400 hover:text-primary-300 font-medium">
            Fazer login
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Back Link */}
        <Link 
          href="/auth/signin"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para o login
        </Link>

        {/* Email */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => handleInputChange(e.target.value)}
            error={errors.email}
            leftIcon={<Mail className="w-4 h-4" />}
            disabled={isLoading}
          />
          {errors.email && (
            <p className="text-xs text-error" id="email-error">
              {errors.email}
            </p>
          )}
        </div>

        {/* Submit Error */}
        {errors.submit && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-xl bg-error/10 border border-error/20 text-error text-sm"
          >
            {errors.submit}
          </motion.div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={isLoading}
          disabled={isLoading}
        >
          {isLoading ? 'Enviando...' : 'Enviar instruções'}
        </Button>

        {/* Help Text */}
        <div className="text-xs text-muted-foreground text-center leading-relaxed">
          <p>
            Você receberá um email com um link seguro para redefinir sua senha.
            O link expira em 1 hora por segurança.
          </p>
        </div>
      </form>
    </AuthForm>
  );
}
