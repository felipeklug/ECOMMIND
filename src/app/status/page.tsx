import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Status do Sistema - ECOMMIND',
  description: 'Acompanhe o status em tempo real dos serviços da ECOMMIND.',
}

export default function StatusPage() {
  const services = [
    { name: 'API Principal', status: 'online', uptime: '99.9%' },
    { name: 'WhatsApp Integration', status: 'online', uptime: '99.8%' },
    { name: 'Bling Integration', status: 'online', uptime: '99.7%' },
    { name: 'Mercado Livre API', status: 'online', uptime: '99.9%' },
    { name: 'Shopee Integration', status: 'online', uptime: '99.6%' },
    { name: 'Dashboard', status: 'online', uptime: '99.9%' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black text-white mb-8">Status do Sistema</h1>
            <p className="text-xl text-gray-400">
              Acompanhe o status em tempo real dos nossos serviços
            </p>
          </div>
          
          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <h2 className="text-2xl font-bold text-white">Todos os sistemas operacionais</h2>
            </div>
            <p className="text-gray-400">
              Última verificação: {new Date().toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="space-y-4">
            {services.map((service, index) => (
              <div key={index} className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      service.status === 'online' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <h3 className="text-lg font-semibold text-white">{service.name}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Uptime</div>
                    <div className="text-lg font-bold text-green-400">{service.uptime}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-400 mb-4">
              Problemas ou dúvidas? Entre em contato conosco
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
            >
              Falar com Suporte
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
