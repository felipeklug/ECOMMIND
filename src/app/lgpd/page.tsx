import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LGPD - Lei Geral de Proteção de Dados - ECOMMIND',
  description: 'Informações sobre conformidade com a LGPD e proteção de dados pessoais na ECOMMIND.',
}

export default function LGPDPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-black text-white mb-8">LGPD</h1>
          <p className="text-xl text-gray-400 mb-12">
            Conformidade com a Lei Geral de Proteção de Dados
          </p>
          
          <div className="prose prose-invert max-w-none">
            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Nosso Compromisso com a LGPD</h2>
              <p className="text-gray-400 leading-relaxed">
                A ECOMMIND está 100% em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). 
                Respeitamos seus direitos e garantimos a proteção adequada de todos os dados pessoais que processamos.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Seus Direitos sob a LGPD</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Confirmação e Acesso</h3>
                  <p className="text-gray-400 text-sm">Confirmar se tratamos seus dados e acessar suas informações</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Correção</h3>
                  <p className="text-gray-400 text-sm">Corrigir dados incompletos, inexatos ou desatualizados</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Anonimização</h3>
                  <p className="text-gray-400 text-sm">Solicitar anonimização de dados desnecessários</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Bloqueio ou Eliminação</h3>
                  <p className="text-gray-400 text-sm">Bloquear ou eliminar dados desnecessários ou excessivos</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Portabilidade</h3>
                  <p className="text-gray-400 text-sm">Receber seus dados em formato estruturado</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Eliminação</h3>
                  <p className="text-gray-400 text-sm">Eliminar dados tratados com consentimento</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Informação</h3>
                  <p className="text-gray-400 text-sm">Saber com quem compartilhamos seus dados</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">Revogação</h3>
                  <p className="text-gray-400 text-sm">Revogar consentimento a qualquer momento</p>
                </div>
              </div>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Como Exercer seus Direitos</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Para exercer qualquer um dos seus direitos sob a LGPD, entre em contato conosco:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• <strong>Email do DPO:</strong> dpo@ecommind.com.br</li>
                <li>• <strong>Email geral:</strong> privacidade@ecommind.com.br</li>
                <li>• <strong>Telefone:</strong> +55 (11) 9999-9999</li>
                <li>• <strong>Prazo de resposta:</strong> até 15 dias úteis</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Medidas de Segurança</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Implementamos medidas técnicas e organizacionais para proteger seus dados:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Criptografia AES-256 para dados em trânsito e repouso</li>
                <li>• Controles de acesso rigorosos e autenticação multifator</li>
                <li>• Monitoramento 24/7 e detecção de anomalias</li>
                <li>• Backups seguros e planos de recuperação</li>
                <li>• Auditorias regulares de segurança</li>
                <li>• Treinamento contínuo da equipe</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Reclamações</h2>
              <p className="text-gray-400 leading-relaxed">
                Se não ficar satisfeito com nossa resposta, você pode apresentar reclamação à 
                Autoridade Nacional de Proteção de Dados (ANPD) através do site: 
                <a href="https://www.gov.br/anpd" className="text-purple-400 hover:text-purple-300">www.gov.br/anpd</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
