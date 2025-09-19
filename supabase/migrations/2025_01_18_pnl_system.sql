-- P&L System - Schema completo para análise financeira por venda
-- Criado em: 2025-01-18

-- 1. Tabela de CMV por SKU/MLB
CREATE TABLE IF NOT EXISTS cad_cmv (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sku_interno VARCHAR(100) NOT NULL,
    mlb_id VARCHAR(50),
    cmv_unitario DECIMAL(10,2) NOT NULL,
    data_vigencia_inicio DATE NOT NULL,
    data_vigencia_fim DATE,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_sku_vigencia UNIQUE(sku_interno, data_vigencia_inicio)
);

-- 2. Tabela de alíquotas de impostos por mês
CREATE TABLE IF NOT EXISTS aliquota_impostos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    competencia DATE NOT NULL, -- YYYY-MM-01
    canal VARCHAR(50) NOT NULL, -- 'mercado_livre', 'shopee', etc
    percentual_imposto DECIMAL(5,2) NOT NULL, -- Ex: 8.50 para 8.5%
    descricao TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_competencia_canal UNIQUE(competencia, canal)
);

-- 3. Tabela de custos de Ads por dia
CREATE TABLE IF NOT EXISTS ads_custos_diarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    data_referencia DATE NOT NULL,
    mlb_id VARCHAR(50) NOT NULL,
    campanha_id VARCHAR(100),
    custo_total DECIMAL(10,2) NOT NULL,
    cliques INTEGER DEFAULT 0,
    impressoes INTEGER DEFAULT 0,
    conversoes INTEGER DEFAULT 0,
    canal VARCHAR(50) DEFAULT 'mercado_livre',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_data_mlb_campanha UNIQUE(data_referencia, mlb_id, campanha_id)
);

-- 4. Tabela de pedidos (dados do ML)
CREATE TABLE IF NOT EXISTS pedidos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pedido_id VARCHAR(50) NOT NULL UNIQUE, -- ID do pedido no ML
    data_pedido TIMESTAMP WITH TIME ZONE NOT NULL,
    data_pagamento TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) NOT NULL,
    mlb_id VARCHAR(50) NOT NULL,
    sku_interno VARCHAR(100),
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    valor_total DECIMAL(10,2) NOT NULL,
    valor_pago DECIMAL(10,2), -- Valor efetivamente pago pelo comprador
    comprador_id VARCHAR(50),
    comprador_nickname VARCHAR(100),
    canal VARCHAR(50) DEFAULT 'mercado_livre',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabela de envios/frete
CREATE TABLE IF NOT EXISTS envios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pedido_id VARCHAR(50) NOT NULL,
    envio_id VARCHAR(50) NOT NULL UNIQUE,
    tipo_envio VARCHAR(50), -- 'fulfillment', 'mercado_envios', 'proprio'
    custo_frete DECIMAL(10,2) DEFAULT 0,
    quem_paga VARCHAR(20) DEFAULT 'comprador', -- 'comprador', 'vendedor'
    status_envio VARCHAR(50),
    data_envio TIMESTAMP WITH TIME ZONE,
    data_entrega TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    FOREIGN KEY (pedido_id) REFERENCES pedidos(pedido_id)
);

-- 6. Tabela de visitas por MLB/dia
CREATE TABLE IF NOT EXISTS visitas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    data_referencia DATE NOT NULL,
    mlb_id VARCHAR(50) NOT NULL,
    total_visitas INTEGER NOT NULL DEFAULT 0,
    visitas_unicas INTEGER DEFAULT 0,
    origem VARCHAR(50), -- 'api', 'manual'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_data_mlb UNIQUE(data_referencia, mlb_id)
);

-- 7. Tabela de P&L por pedido (calculado)
CREATE TABLE IF NOT EXISTS pnl_pedidos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pedido_id VARCHAR(50) NOT NULL UNIQUE,
    data_calculo DATE NOT NULL,
    
    -- Receitas
    receita_bruta DECIMAL(10,2) NOT NULL,
    
    -- Custos
    taxa_ml DECIMAL(10,2) DEFAULT 0,
    custo_frete DECIMAL(10,2) DEFAULT 0,
    cmv_unitario DECIMAL(10,2) DEFAULT 0,
    cmv_total DECIMAL(10,2) DEFAULT 0,
    imposto_valor DECIMAL(10,2) DEFAULT 0,
    imposto_percentual DECIMAL(5,2) DEFAULT 0,
    ads_alocado DECIMAL(10,2) DEFAULT 0,
    
    -- Resultado
    lucro_liquido DECIMAL(10,2) NOT NULL,
    margem_percentual DECIMAL(5,2) NOT NULL,
    
    -- Metadados
    mlb_id VARCHAR(50) NOT NULL,
    sku_interno VARCHAR(100),
    quantidade INTEGER NOT NULL,
    canal VARCHAR(50) DEFAULT 'mercado_livre',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    FOREIGN KEY (pedido_id) REFERENCES pedidos(pedido_id)
);

-- 8. Tabela de DRE mensal por canal
CREATE TABLE IF NOT EXISTS dre_mensal (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    competencia DATE NOT NULL, -- YYYY-MM-01
    canal VARCHAR(50) NOT NULL,
    
    -- Receitas
    receita_bruta DECIMAL(12,2) DEFAULT 0,
    devolucoes DECIMAL(12,2) DEFAULT 0,
    receita_liquida DECIMAL(12,2) DEFAULT 0,
    
    -- Custos
    impostos DECIMAL(12,2) DEFAULT 0,
    comissao_ml DECIMAL(12,2) DEFAULT 0,
    frete DECIMAL(12,2) DEFAULT 0,
    cmv DECIMAL(12,2) DEFAULT 0,
    ads DECIMAL(12,2) DEFAULT 0,
    
    -- Resultado
    resultado_operacional DECIMAL(12,2) DEFAULT 0,
    margem_operacional DECIMAL(5,2) DEFAULT 0,
    
    -- Metadados
    total_pedidos INTEGER DEFAULT 0,
    total_itens INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_competencia_canal_dre UNIQUE(competencia, canal)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_pedidos_data ON pedidos(data_pedido);
CREATE INDEX IF NOT EXISTS idx_pedidos_mlb ON pedidos(mlb_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_sku ON pedidos(sku_interno);
CREATE INDEX IF NOT EXISTS idx_pnl_data ON pnl_pedidos(data_calculo);
CREATE INDEX IF NOT EXISTS idx_pnl_mlb ON pnl_pedidos(mlb_id);
CREATE INDEX IF NOT EXISTS idx_ads_data_mlb ON ads_custos_diarios(data_referencia, mlb_id);
CREATE INDEX IF NOT EXISTS idx_visitas_data_mlb ON visitas(data_referencia, mlb_id);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cad_cmv_updated_at BEFORE UPDATE ON cad_cmv FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pedidos_updated_at BEFORE UPDATE ON pedidos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pnl_pedidos_updated_at BEFORE UPDATE ON pnl_pedidos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dre_mensal_updated_at BEFORE UPDATE ON dre_mensal FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
