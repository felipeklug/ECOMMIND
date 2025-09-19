"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Twitter, 
  Linkedin, 
  Instagram,
  Youtube
} from 'lucide-react';

const footerLinks = {
  product: [
    { label: 'Funcionalidades', href: '#funcionalidades' },
    { label: 'Preços', href: '#precos' },
    { label: 'Integrações', href: '/integracoes' },
    { label: 'API', href: '/api' },
  ],
  company: [
    { label: 'Sobre nós', href: '/sobre' },
    { label: 'Blog', href: '/blog' },
    { label: 'Carreiras', href: '/carreiras' },
    { label: 'Imprensa', href: '/imprensa' },
  ],
  support: [
    { label: 'Central de Ajuda', href: '/ajuda' },
    { label: 'Documentação', href: '/docs' },
    { label: 'Status', href: '/status' },
    { label: 'Contato', href: '/contato' },
  ],
  legal: [
    { label: 'Privacidade', href: '/privacidade' },
    { label: 'Termos de Uso', href: '/termos' },
    { label: 'LGPD', href: '/lgpd' },
    { label: 'Cookies', href: '/cookies' },
  ],
};

const socialLinks = [
  { icon: Twitter, href: 'https://twitter.com/ecommind', label: 'Twitter' },
  { icon: Linkedin, href: 'https://linkedin.com/company/ecommind', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://instagram.com/ecommind', label: 'Instagram' },
  { icon: Youtube, href: 'https://youtube.com/@ecommind', label: 'YouTube' },
];

export function FooterSite() {
  const handleLinkClick = (href: string, label: string) => {
    // Analytics tracking
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({
        event: 'footer_link_click',
        link_text: label,
        link_url: href,
      });
    }
  };

  return (
    <footer className="bg-surface border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              {/* Logo */}
              <Link href="/" className="flex items-center space-x-3 mb-6">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, rgb(124, 58, 237) 0%, rgb(168, 85, 247) 100%)' }}
                >
                  <span className="text-white font-bold text-lg">E</span>
                </div>
                <span className="text-h3 font-bold gradient-text">
                  ECOMMIND
                </span>
              </Link>

              {/* Description */}
              <p className="text-body text-muted-foreground mb-6 max-w-sm">
                Nunca mais perca venda por falta de resposta. 
                Unifique atendimentos e automatize com IA.
              </p>

              {/* Contact Info */}
              <div className="space-y-3 text-body-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4" style={{ color: 'rgb(124, 58, 237)' }} />
                  <span>contato@ecommind.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4" style={{ color: 'rgb(124, 58, 237)' }} />
                  <span>+55 (11) 9999-9999</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4" style={{ color: 'rgb(124, 58, 237)' }} />
                  <span>São Paulo, SP - Brasil</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Links Sections */}
          <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Product */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <h3 className="text-body font-bold text-foreground mb-4">Produto</h3>
              <ul className="space-y-3">
                {footerLinks.product.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => handleLinkClick(link.href, link.label)}
                      className="text-body-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Company */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <h3 className="text-body font-bold text-foreground mb-4">Empresa</h3>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => handleLinkClick(link.href, link.label)}
                      className="text-body-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Support */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <h3 className="text-body font-bold text-foreground mb-4">Suporte</h3>
              <ul className="space-y-3">
                {footerLinks.support.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => handleLinkClick(link.href, link.label)}
                      className="text-body-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Legal */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <h3 className="text-body font-bold text-foreground mb-4">Legal</h3>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => handleLinkClick(link.href, link.label)}
                      className="text-body-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="border-t border-border pt-8 mt-12"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Copyright */}
            <p className="text-body-sm text-muted-foreground">
              © 2024 ECOMMIND. Todos os direitos reservados.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <Link
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleLinkClick(social.href, social.label)}
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
