# 🔌 Guia de Integrações ECOMMIND

Este documento explica como configurar e usar as integrações com marketplaces e serviços externos no ECOMMIND.

## 📋 Integrações Disponíveis

### ✅ Implementadas
- **Mercado Livre** - Produtos, pedidos, estoque
- **Shopee** - Gestão completa da loja
- **Amazon SP-API** - FBA, inventário, pedidos
- **Bling ERP** - Sistema ERP completo
- **WhatsApp Business** - Atendimento automatizado

### 🚧 Em Desenvolvimento
- **Magazine Luiza**
- **Casas Bahia**
- **Americanas**
- **AliExpress**

## 🚀 Configuração Rápida

### 1. Configurar Variáveis de Ambiente

Copie o arquivo de exemplo:
```bash
cp .env.example .env.local
```

### 2. Mercado Livre

1. **Registrar Aplicação**
   - Acesse: https://developers.mercadolivre.com.br/
   - Crie uma nova aplicação
   - Configure a URL de callback: `http://localhost:3001/api/integrations/mercado-livre/callback`

2. **Configurar .env.local**
   ```env
   MERCADO_LIVRE_CLIENT_ID=seu_client_id_aqui
   MERCADO_LIVRE_CLIENT_SECRET=seu_client_secret_aqui
   MERCADO_LIVRE_REDIRECT_URI=http://localhost:3001/api/integrations/mercado-livre/callback
   ```

3. **Conectar**
   - Vá para `/app/settings/integrations`
   - Clique em "Conectar" no card do Mercado Livre
   - Autorize a aplicação

### 3. Shopee

1. **Registrar como Partner**
   - Acesse: https://open.shopee.com/
   - Registre-se como desenvolvedor
   - Crie uma aplicação

2. **Configurar .env.local**
   ```env
   SHOPEE_PARTNER_ID=seu_partner_id_aqui
   SHOPEE_PARTNER_KEY=sua_partner_key_aqui
   ```

3. **Conectar**
   - Vá para `/app/settings/integrations`
   - Clique em "Conectar" no card do Shopee
   - Autorize a loja

### 4. Amazon SP-API

⚠️ **Configuração Manual Necessária**

1. **Registrar Aplicação**
   - Acesse Seller Central
   - Vá para Apps & Services > Develop apps
   - Registre uma nova aplicação

2. **Gerar Refresh Token**
   - Use o processo de self-authorization
   - Documentação: https://developer-docs.amazon.com/sp-api/docs/self-authorization

3. **Configurar .env.local**
   ```env
   AMAZON_CLIENT_ID=amzn1.application-oa2-client.xxx
   AMAZON_CLIENT_SECRET=seu_client_secret
   AMAZON_REFRESH_TOKEN=Atzr|IwEBIxxx
   AMAZON_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
   AMAZON_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
   AMAZON_REGION=us-east-1
   AMAZON_MARKETPLACE_ID=ATVPDKIKX0DER
   ```

4. **Testar Conexão**
   - Vá para `/app/settings/integrations`
   - Clique em "Conectar" no card da Amazon

### 5. Bling ERP

1. **Obter Credenciais**
   - Acesse: https://developer.bling.com.br/
   - Registre uma aplicação
   - Obtenha Client ID e Client Secret

2. **Configurar .env.local**
   ```env
   BLING_CLIENT_ID=seu_client_id_aqui
   BLING_CLIENT_SECRET=seu_client_secret_aqui
   BLING_REDIRECT_URI=http://localhost:3001/api/integrations/bling/callback
   ```

### 6. WhatsApp Business

1. **Configurar Meta Business**
   - Acesse: https://business.facebook.com/
   - Configure WhatsApp Business API
   - Obtenha tokens de acesso

2. **Configurar .env.local**
   ```env
   WHATSAPP_BUSINESS_ACCOUNT_ID=seu_business_account_id
   WHATSAPP_ACCESS_TOKEN=seu_access_token
   WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
   WHATSAPP_WEBHOOK_VERIFY_TOKEN=seu_verify_token
   ```

## 🔧 Uso das APIs

### Endpoints Disponíveis

#### Mercado Livre
```bash
# Obter URL de autorização
GET /api/integrations/mercado-livre/auth

# Trocar código por tokens
POST /api/integrations/mercado-livre/auth
{
  "code": "authorization_code",
  "userId": "user_id"
}

# Buscar produtos
GET /api/integrations/mercado-livre/products?userId=user_id&offset=0&limit=50

# Atualizar produto
PUT /api/integrations/mercado-livre/products
{
  "productId": "MLB123456",
  "updates": { "available_quantity": 10 },
  "userId": "user_id"
}

# Buscar pedidos
GET /api/integrations/mercado-livre/orders?userId=user_id&offset=0&limit=50
```

#### Shopee
```bash
# Obter URL de autorização
GET /api/integrations/shopee/auth?redirectUrl=callback_url

# Trocar código por tokens
POST /api/integrations/shopee/auth
{
  "code": "authorization_code",
  "shopId": "shop_id",
  "userId": "user_id"
}
```

#### Amazon
```bash
# Testar configuração
POST /api/integrations/amazon/auth
{
  "userId": "user_id"
}
```

## 🔒 Segurança

### Boas Práticas

1. **Nunca commitar credenciais**
   - Use `.env.local` para desenvolvimento
   - Configure variáveis de ambiente no servidor de produção

2. **Rotacionar tokens regularmente**
   - Implemente refresh automático
   - Monitore expiração de tokens

3. **Validar webhooks**
   - Sempre verifique assinaturas
   - Use HTTPS em produção

4. **Rate limiting**
   - Respeite limites das APIs
   - Implemente backoff exponencial

### Monitoramento

```typescript
// Exemplo de monitoramento de API
const apiMetrics = {
  mercadoLivre: {
    requests: 1250,
    errors: 3,
    lastSync: '2024-01-15T10:30:00Z',
    rateLimit: '95%'
  },
  shopee: {
    requests: 890,
    errors: 1,
    lastSync: '2024-01-15T10:25:00Z',
    rateLimit: '67%'
  }
}
```

## 🐛 Troubleshooting

### Problemas Comuns

#### Mercado Livre
- **Token expirado**: Implemente refresh automático
- **Rate limit**: Aguarde reset ou use cache
- **Produto não encontrado**: Verifique se o produto existe

#### Shopee
- **Assinatura inválida**: Verifique partner_key
- **Shop não autorizado**: Refaça autorização
- **Timestamp inválido**: Sincronize relógio do servidor

#### Amazon
- **Credenciais inválidas**: Verifique AWS keys
- **Marketplace não suportado**: Confirme marketplace_id
- **Throttling**: Implemente retry com backoff

### Logs de Debug

```bash
# Habilitar logs detalhados
DEBUG=ecommind:integrations npm run dev

# Logs específicos por integração
DEBUG=ecommind:mercado-livre npm run dev
DEBUG=ecommind:shopee npm run dev
DEBUG=ecommind:amazon npm run dev
```

## 📊 Métricas e Analytics

### KPIs de Integração

- **Uptime**: > 99.5%
- **Latência média**: < 2s
- **Taxa de erro**: < 1%
- **Sincronização**: A cada 5 minutos

### Dashboard de Monitoramento

Acesse `/app/settings/integrations` para ver:
- Status de conexão
- Última sincronização
- Métricas de performance
- Logs de erro

## 🔄 Sincronização

### Estratégias

1. **Real-time**: Webhooks para eventos críticos
2. **Batch**: Sincronização em lote a cada 5 minutos
3. **Manual**: Sincronização sob demanda

### Ordem de Prioridade

1. **Pedidos** - Tempo real
2. **Estoque** - A cada 5 minutos
3. **Produtos** - A cada 15 minutos
4. **Preços** - A cada 30 minutos

## 📞 Suporte

- **Documentação**: `/docs/integrations`
- **Email**: suporte@ecommind.com.br
- **Discord**: https://discord.gg/ecommind
- **GitHub Issues**: https://github.com/ecommind/issues

---

**Última atualização**: Janeiro 2024
**Versão**: 1.0.0
