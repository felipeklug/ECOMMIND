import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Termos de Uso - ECOMMIND',
  description: 'Termos de uso e condições gerais da plataforma ECOMMIND.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-black text-white mb-8">Termos de Uso</h1>
          <p className="text-gray-400 mb-12">Última atualização: Janeiro de 2025</p>
          
          <div className="prose prose-invert max-w-none">
            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">1. Aceitação dos Termos</h2>
              <p className="text-gray-400 leading-relaxed">
                Ao acessar e usar a plataforma ECOMMIND, você concorda em cumprir e estar vinculado a estes Termos de Uso. 
                Se você não concordar com qualquer parte destes termos, não deve usar nossos serviços.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">2. Descrição do Serviço</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                A ECOMMIND é uma plataforma de automação e inteligência artificial para e-commerce que oferece:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Integração com marketplaces (Mercado Livre, Shopee, etc.)</li>
                <li>• Automação de atendimento via WhatsApp</li>
                <li>• Gestão unificada de pedidos e estoque</li>
                <li>• Relatórios e análises de vendas</li>
                <li>• Inteligência artificial para otimização de processos</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">3. Conta do Usuário</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Para usar nossos serviços, você deve:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Fornecer informações precisas e atualizadas</li>
                <li>• Manter a segurança de sua conta e senha</li>
                <li>• Notificar-nos imediatamente sobre qualquer uso não autorizado</li>
                <li>• Ser responsável por todas as atividades em sua conta</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">4. Uso Aceitável</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Você concorda em não usar nossos serviços para:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Atividades ilegais ou fraudulentas</li>
                <li>• Violação de direitos de propriedade intelectual</li>
                <li>• Transmissão de malware ou código malicioso</li>
                <li>• Spam ou comunicações não solicitadas</li>
                <li>• Interferência com o funcionamento da plataforma</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">5. Pagamentos e Cancelamentos</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                • Os pagamentos são processados mensalmente ou anualmente conforme o plano escolhido<br/>
                • Você pode cancelar sua assinatura a qualquer momento<br/>
                • Não oferecemos reembolsos para períodos já utilizados<br/>
                • Preços podem ser alterados com aviso prévio de 30 dias
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">6. Propriedade Intelectual</h2>
              <p className="text-gray-400 leading-relaxed">
                Todos os direitos de propriedade intelectual da plataforma ECOMMIND pertencem a nós ou nossos licenciadores. 
                Você recebe apenas uma licença limitada para usar nossos serviços conforme estes termos.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">7. Limitação de Responsabilidade</h2>
              <p className="text-gray-400 leading-relaxed">
                Nossa responsabilidade é limitada ao valor pago pelos serviços. Não somos responsáveis por danos indiretos, 
                lucros cessantes ou outras perdas consequenciais.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">8. Modificações</h2>
              <p className="text-gray-400 leading-relaxed">
                Reservamos o direito de modificar estes termos a qualquer momento. As alterações entrarão em vigor 
                imediatamente após a publicação. O uso continuado dos serviços constitui aceitação dos novos termos.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">9. Contato</h2>
              <p className="text-gray-400 leading-relaxed">
                Para questões sobre estes termos, entre em contato conosco em: contato@ecommind.com.br
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
