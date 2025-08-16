/**
 * Security Section - Segurança e Conformidade
 */

'use client';

import { motion } from 'framer-motion';
import { 
  Shield, 
  Lock, 
  Database, 
  FileText, 
  Users, 
  HardDrive 
} from 'lucide-react';

interface SecurityFeature {
  icon: React.ReactNode;
  title: string;
  description: string;
  details: string[];
}

interface SecuritySectionProps {
  features?: SecurityFeature[];
}

const defaultFeatures: SecurityFeature[] = [
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Conformidade LGPD',
    description: 'Total conformidade com a Lei Geral de Proteção de Dados',
    details: [
      'Consentimento explícito para coleta de dados',
      'Direito ao esquecimento implementado',
      'Relatórios de conformidade automáticos',
      'Auditoria completa de acesso aos dados'
    ]
  },
  {
    icon: <Lock className="w-6 h-6" />,
    title: 'Criptografia AES-256',
    description: 'Proteção militar para todos os seus dados sensíveis',
    details: [
      'Tokens de integração criptografados',
      'Dados em trânsito protegidos por TLS 1.3',
      'Chaves rotacionadas automaticamente',
      'Zero-knowledge para dados críticos'
    ]
  },
  {
    icon: <Database className="w-6 h-6" />,
    title: 'Row Level Security (RLS)',
    description: 'Isolamento total entre empresas no banco de dados',
    details: [
      'Cada empresa vê apenas seus dados',
      'Políticas de segurança automáticas',
      'Auditoria de acesso em tempo real',
      'Backup isolado por tenant'
    ]
  },
  {
    icon: <FileText className="w-6 h-6" />,
    title: 'Logs Seguros',
    description: 'Monitoramento sem exposição de informações pessoais',
    details: [
      'PII automaticamente removido dos logs',
      'Rastreabilidade completa de ações',
      'Retenção configurável por tipo',
      'Alertas de atividade suspeita'
    ]
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'SSO Empresarial',
    description: 'Single Sign-On para máxima segurança corporativa',
    details: [
      'Integração com Google Workspace',
      'Suporte a SAML 2.0',
      'Autenticação multi-fator (MFA)',
      'Controle granular de permissões'
    ]
  },
  {
    icon: <HardDrive className="w-6 h-6" />,
    title: 'Backups Automáticos',
    description: 'Seus dados sempre protegidos e recuperáveis',
    details: [
      'Backup incremental a cada 6 horas',
      'Retenção de 90 dias automática',
      'Teste de recuperação mensal',
      'Geo-redundância em 3 regiões'
    ]
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

export function SecuritySection({ features = defaultFeatures }: SecuritySectionProps) {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Segurança de Nível Bancário
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Seus dados protegidos pelas mais rigorosas práticas de segurança e conformidade
          </p>
        </motion.div>

        {/* Security Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group"
            >
              <div className="bg-card border rounded-2xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <div className="text-primary">
                    {feature.icon}
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="font-semibold text-lg mb-2 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                  {feature.description}
                </p>

                {/* Details */}
                <ul className="space-y-2">
                  {feature.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        {detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Certifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-16"
        >
          <div className="bg-card border rounded-2xl p-8 max-w-4xl mx-auto">
            <h3 className="font-semibold text-lg mb-4">
              Certificações e Conformidade
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm text-muted-foreground">
              <div className="text-center">
                <div className="font-medium text-foreground">LGPD</div>
                <div>Lei Geral de Proteção de Dados</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-foreground">ISO 27001</div>
                <div>Gestão de Segurança da Informação</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-foreground">SOC 2</div>
                <div>Controles de Segurança</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-foreground">99.9%</div>
                <div>Uptime Garantido</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
