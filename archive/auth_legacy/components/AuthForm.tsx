/**
 * Auth Form Component - ECOMMIND Design System
 * Base authentication form with premium styling
 */

'use client';

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface AuthFormProps {
  mode: 'signin' | 'signup' | 'reset';
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const AuthForm = React.forwardRef<HTMLDivElement, AuthFormProps>(
  ({ mode, title, subtitle, children, footer, className }, ref) => {
    return (
      <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-surface via-surface to-primary-950/20 p-4", className)}>
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-accent-500/10 blur-3xl" />
        </div>

        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md relative z-10"
        >
          <Card className="shadow-glow border-primary-700">
            <CardHeader className="text-center space-y-4">
              {/* Logo */}
              <Link 
                href="/" 
                className="flex items-center justify-center space-x-2 text-xl font-bold text-foreground hover:text-primary-400 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">E</span>
                </div>
                <span>ECOMMIND</span>
              </Link>

              {/* Title */}
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-muted-foreground">
                    {subtitle}
                  </p>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {children}

              {/* LGPD Notice */}
              <div className="text-center">
                <Badge variant="outline" className="text-xs">
                  🔒 Seus dados protegidos pela LGPD
                </Badge>
              </div>

              {/* Footer */}
              {footer && (
                <div className="text-center text-sm text-muted-foreground border-t border-primary-800 pt-6">
                  {footer}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Links */}
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <div className="flex justify-center space-x-4">
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacidade
              </Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">
                Termos
              </Link>
              <Link href="/help" className="hover:text-foreground transition-colors">
                Ajuda
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }
);

AuthForm.displayName = "AuthForm";

export { AuthForm };
