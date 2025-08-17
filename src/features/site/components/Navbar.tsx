/**
 * Navbar Component - ECOMMIND Design System
 * Premium navigation with scroll-aware blur and backdrop
 */

'use client';

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export interface NavbarProps {
  className?: string;
}

const Navbar = React.forwardRef<HTMLElement, NavbarProps>(
  ({ className }, ref) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 10);
      };

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
      { href: "#features", label: "Funcionalidades" },
      { href: "#modules", label: "Módulos" },
      { href: "#pricing", label: "Preços" },
      { href: "#faq", label: "FAQ" },
    ];

    return (
      <nav
        ref={ref}
        className={cn(
          "fixed top-0 left-0 right-0 z-fixed transition-all duration-300",
          isScrolled 
            ? "bg-surface/80 backdrop-blur-xl border-b border-primary-800/50 shadow-soft" 
            : "bg-transparent",
          className
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link 
              href="/" 
              className="flex items-center space-x-2 text-xl font-bold text-foreground hover:text-primary-400 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span>ECOMMIND</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTAs */}
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/signin">
                  Entrar
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/signup">
                  Começar Grátis
                </Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon-sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-primary-800/50 bg-surface/95 backdrop-blur-xl">
              <div className="px-4 py-6 space-y-4">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block text-base font-medium text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                
                <div className="pt-4 space-y-3 border-t border-primary-800/50">
                  <Button variant="ghost" size="sm" className="w-full" asChild>
                    <Link href="/auth/signin">
                      Entrar
                    </Link>
                  </Button>
                  <Button size="sm" className="w-full" asChild>
                    <Link href="/auth/signup">
                      Começar Grátis
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    );
  }
);

Navbar.displayName = "Navbar";

export { Navbar };
