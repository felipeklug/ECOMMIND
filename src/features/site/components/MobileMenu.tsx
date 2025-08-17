/**
 * Mobile Menu Component - ECOMMIND Design System
 * Premium mobile navigation menu
 */

'use client';

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const MobileMenu = React.forwardRef<HTMLDivElement, MobileMenuProps>(
  ({ isOpen, onClose, className }, ref) => {
    const navLinks = [
      { href: "#features", label: "Funcionalidades" },
      { href: "#modules", label: "Módulos" },
      { href: "#how-it-works", label: "Como Funciona" },
      { href: "#benefits", label: "Benefícios" },
      { href: "#pricing", label: "Preços" },
      { href: "#security", label: "Segurança" },
      { href: "#faq", label: "FAQ" },
    ];

    const menuVariants = {
      closed: {
        opacity: 0,
        x: "100%",
        transition: {
          duration: 0.3,
          ease: "easeInOut" as const
        }
      },
      open: {
        opacity: 1,
        x: 0,
        transition: {
          duration: 0.3,
          ease: "easeInOut" as const
        }
      }
    };

    const linkVariants = {
      closed: { opacity: 0, x: 20 },
      open: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: {
          delay: i * 0.1,
          duration: 0.3
        }
      })
    };

    // Close menu when clicking outside or pressing escape
    React.useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      if (isOpen) {
        document.addEventListener('keydown', handleEscape);
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'unset';
      }

      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }, [isOpen, onClose]);

    return (
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-surface/80 backdrop-blur-sm z-modal-backdrop"
              onClick={onClose}
            />

            {/* Menu */}
            <motion.div
              ref={ref}
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className={cn(
                "fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-surface border-l border-primary-800 z-modal",
                className
              )}
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-primary-800">
                  <Link 
                    href="/" 
                    className="flex items-center space-x-2 text-xl font-bold text-foreground"
                    onClick={onClose}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">E</span>
                    </div>
                    <span>ECOMMIND</span>
                  </Link>

                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onClose}
                    aria-label="Fechar menu"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-6 py-8">
                  <ul className="space-y-6">
                    {navLinks.map((link, index) => (
                      <motion.li
                        key={link.href}
                        custom={index}
                        variants={linkVariants}
                        initial="closed"
                        animate="open"
                      >
                        <a
                          href={link.href}
                          className="block text-lg font-medium text-muted-foreground hover:text-foreground transition-colors"
                          onClick={onClose}
                        >
                          {link.label}
                        </a>
                      </motion.li>
                    ))}
                  </ul>
                </nav>

                {/* CTAs */}
                <div className="p-6 border-t border-primary-800 space-y-4">
                  <Button 
                    variant="ghost" 
                    size="lg" 
                    className="w-full" 
                    asChild
                  >
                    <Link href="/auth/signin" onClick={onClose}>
                      Entrar
                    </Link>
                  </Button>
                  <Button 
                    size="lg" 
                    className="w-full" 
                    asChild
                  >
                    <Link href="/auth/signup" onClick={onClose}>
                      Começar Grátis
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }
);

MobileMenu.displayName = "MobileMenu";

export { MobileMenu };
