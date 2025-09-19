import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Privacidade - ECOMMIND',
  description: 'Política de privacidade e proteção de dados da ECOMMIND, em conformidade com a LGPD.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-black text-white mb-8">Política de Privacidade</h1>
          <p className="text-gray-400 mb-12">Última atualização: Janeiro de 2025</p>
          
          <div className="prose prose-invert max-w-none">
            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">1. Informações que Coletamos</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Coletamos as seguintes informações para fornecer nossos serviços:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• <strong>Dados de cadastro:</strong> nome, email, telefone, empresa</li>
                <li>• <strong>Dados de uso:</strong> logs de acesso, preferências, configurações</li>
                <li>• <strong>Dados comerciais:</strong> produtos, pedidos, clientes (via integrações)</li>
                <li>• <strong>Dados de comunicação:</strong> mensagens do WhatsApp, emails</li>
                <li>• <strong>Dados técnicos:</strong> IP, navegador, dispositivo</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">2. Como Usamos suas Informações</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Utilizamos seus dados para:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Fornecer e melhorar nossos serviços</li>
                <li>• Processar transações e pedidos</li>
                <li>• Enviar comunicações importantes sobre o serviço</li>
                <li>• Personalizar sua experiência na plataforma</li>
                <li>• Cumprir obrigações legais e regulamentares</li>
                <li>• Prevenir fraudes e garantir segurança</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">3. Compartilhamento de Dados</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Não vendemos seus dados pessoais. Compartilhamos informações apenas quando:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Necessário para fornecer nossos serviços (ex: integrações)</li>
                <li>• Exigido por lei ou ordem judicial</li>
                <li>• Com seu consentimento explícito</li>
                <li>• Para proteger nossos direitos legais</li>
                <li>• Com prestadores de serviços sob contrato de confidencialidade</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">4. Segurança dos Dados</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Implementamos medidas de segurança robustas:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Criptografia AES-256 para dados em trânsito e repouso</li>
                <li>• Autenticação multifator obrigatória</li>
                <li>• Monitoramento 24/7 de atividades suspeitas</li>
                <li>• Backups seguros e redundantes</li>
                <li>• Auditorias de segurança regulares</li>
                <li>• Certificações ISO 27001 e SOC 2</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">5. Seus Direitos (LGPD)</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Conforme a Lei Geral de Proteção de Dados, você tem direito a:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• <strong>Acesso:</strong> saber quais dados temos sobre você</li>
                <li>• <strong>Correção:</strong> corrigir dados incompletos ou incorretos</li>
                <li>• <strong>Exclusão:</strong> solicitar a remoção de seus dados</li>
                <li>• <strong>Portabilidade:</strong> receber seus dados em formato estruturado</li>
                <li>• <strong>Oposição:</strong> opor-se ao tratamento de seus dados</li>
                <li>• <strong>Revogação:</strong> retirar consentimento a qualquer momento</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">6. Retenção de Dados</h2>
              <p className="text-gray-400 leading-relaxed">
                Mantemos seus dados apenas pelo tempo necessário para cumprir as finalidades descritas nesta política 
                ou conforme exigido por lei. Dados de transações são mantidos por 5 anos conforme legislação fiscal.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">7. Cookies e Tecnologias Similares</h2>
              <p className="text-gray-400 leading-relaxed">
                Utilizamos cookies para melhorar sua experiência, analisar o uso da plataforma e personalizar conteúdo. 
                Você pode gerenciar suas preferências de cookies nas configurações do navegador.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">8. Transferência Internacional</h2>
              <p className="text-gray-400 leading-relaxed">
                Seus dados são processados principalmente no Brasil. Quando necessário transferir dados para outros países, 
                garantimos proteção adequada através de cláusulas contratuais padrão.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">9. Alterações nesta Política</h2>
              <p className="text-gray-400 leading-relaxed">
                Podemos atualizar esta política periodicamente. Notificaremos sobre mudanças significativas por email 
                ou através da plataforma. O uso continuado constitui aceitação das alterações.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">10. Contato</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Para exercer seus direitos ou esclarecer dúvidas sobre privacidade:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• <strong>Email:</strong> privacidade@ecommind.com.br</li>
                <li>• <strong>DPO:</strong> dpo@ecommind.com.br</li>
                <li>• <strong>Telefone:</strong> +55 (11) 9999-9999</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
