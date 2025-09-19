-- Migração para dados históricos do Mercado Livre
-- Tabelas para armazenar produtos, pedidos e visitas dos últimos 12 meses

-- Tabela genérica de integrações (se não existir)
CREATE TABLE IF NOT EXISTS integrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    credentials TEXT NOT NULL, -- JSON criptografado
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(company_id, type)
);

-- Índices para integrações
CREATE INDEX IF NOT EXISTS idx_integrations_company_type ON integrations(company_id, type);
CREATE INDEX IF NOT EXISTS idx_integrations_status ON integrations(status);

-- Tabela de produtos do Mercado Livre
CREATE TABLE IF NOT EXISTS ml_products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id TEXT NOT NULL,
    mlb_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category_id TEXT,
    price DECIMAL(15,2),
    available_quantity INTEGER DEFAULT 0,
    sold_quantity INTEGER DEFAULT 0,
    condition TEXT,
    listing_type_id TEXT,
    permalink TEXT,
    thumbnail TEXT,
    status TEXT,
    attributes JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(company_id, mlb_id)
);

-- Tabela de pedidos do Mercado Livre
CREATE TABLE IF NOT EXISTS ml_orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id TEXT NOT NULL,
    ml_order_id TEXT NOT NULL,
    status TEXT,
    date_created TIMESTAMP WITH TIME ZONE,
    date_closed TIMESTAMP WITH TIME ZONE,
    total_amount DECIMAL(15,2),
    currency_id TEXT DEFAULT 'BRL',
    buyer_id TEXT,
    buyer_nickname TEXT,
    payments JSONB DEFAULT '[]'::jsonb,
    shipping JSONB DEFAULT '{}'::jsonb,
    order_items JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(company_id, ml_order_id)
);

-- Tabela de visitas do Mercado Livre
CREATE TABLE IF NOT EXISTS ml_visits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    date DATE NOT NULL,
    total_visits INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(company_id, item_id, date)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_ml_products_company_id ON ml_products(company_id);
CREATE INDEX IF NOT EXISTS idx_ml_products_mlb_id ON ml_products(mlb_id);
CREATE INDEX IF NOT EXISTS idx_ml_products_category_id ON ml_products(category_id);
CREATE INDEX IF NOT EXISTS idx_ml_products_status ON ml_products(status);

CREATE INDEX IF NOT EXISTS idx_ml_orders_company_id ON ml_orders(company_id);
CREATE INDEX IF NOT EXISTS idx_ml_orders_ml_order_id ON ml_orders(ml_order_id);
CREATE INDEX IF NOT EXISTS idx_ml_orders_status ON ml_orders(status);
CREATE INDEX IF NOT EXISTS idx_ml_orders_date_created ON ml_orders(date_created);
CREATE INDEX IF NOT EXISTS idx_ml_orders_buyer_id ON ml_orders(buyer_id);

CREATE INDEX IF NOT EXISTS idx_ml_visits_company_id ON ml_visits(company_id);
CREATE INDEX IF NOT EXISTS idx_ml_visits_item_id ON ml_visits(item_id);
CREATE INDEX IF NOT EXISTS idx_ml_visits_date ON ml_visits(date);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_ml_products_updated_at 
    BEFORE UPDATE ON ml_products 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ml_orders_updated_at 
    BEFORE UPDATE ON ml_orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para calcular métricas de vendas por período
CREATE OR REPLACE FUNCTION get_sales_metrics(
    p_company_id TEXT,
    p_date_from DATE,
    p_date_to DATE
)
RETURNS TABLE (
    total_orders INTEGER,
    total_revenue DECIMAL(15,2),
    total_items_sold INTEGER,
    avg_order_value DECIMAL(15,2),
    top_selling_products JSONB
) AS $$
BEGIN
    RETURN QUERY
    WITH order_stats AS (
        SELECT 
            COUNT(*)::INTEGER as order_count,
            COALESCE(SUM(total_amount), 0) as revenue,
            COALESCE(SUM(
                (SELECT SUM((item->>'quantity')::INTEGER) 
                 FROM jsonb_array_elements(order_items) as item)
            ), 0)::INTEGER as items_sold
        FROM ml_orders 
        WHERE company_id = p_company_id 
        AND date_created::DATE BETWEEN p_date_from AND p_date_to
        AND status IN ('paid', 'shipped', 'delivered')
    ),
    top_products AS (
        SELECT jsonb_agg(
            jsonb_build_object(
                'mlb_id', item->>'item_id',
                'title', item->'item'->>'title',
                'quantity_sold', SUM((item->>'quantity')::INTEGER),
                'revenue', SUM((item->>'quantity')::INTEGER * (item->>'unit_price')::DECIMAL)
            ) ORDER BY SUM((item->>'quantity')::INTEGER) DESC
        ) as top_products_json
        FROM ml_orders o,
        jsonb_array_elements(o.order_items) as item
        WHERE o.company_id = p_company_id 
        AND o.date_created::DATE BETWEEN p_date_from AND p_date_to
        AND o.status IN ('paid', 'shipped', 'delivered')
        GROUP BY item->>'item_id', item->'item'->>'title'
        LIMIT 10
    )
    SELECT 
        os.order_count,
        os.revenue,
        os.items_sold,
        CASE WHEN os.order_count > 0 THEN os.revenue / os.order_count ELSE 0 END,
        COALESCE(tp.top_products_json, '[]'::jsonb)
    FROM order_stats os
    CROSS JOIN top_products tp;
END;
$$ LANGUAGE plpgsql;

-- Função para obter produtos com baixo estoque
CREATE OR REPLACE FUNCTION get_low_stock_products(
    p_company_id TEXT,
    p_threshold INTEGER DEFAULT 10
)
RETURNS TABLE (
    mlb_id TEXT,
    title TEXT,
    available_quantity INTEGER,
    sold_quantity INTEGER,
    category_id TEXT,
    price DECIMAL(15,2),
    status TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.mlb_id,
        p.title,
        p.available_quantity,
        p.sold_quantity,
        p.category_id,
        p.price,
        p.status
    FROM ml_products p
    WHERE p.company_id = p_company_id
    AND p.available_quantity <= p_threshold
    AND p.status = 'active'
    ORDER BY p.available_quantity ASC, p.sold_quantity DESC;
END;
$$ LANGUAGE plpgsql;

-- Função para análise de performance por categoria
CREATE OR REPLACE FUNCTION get_category_performance(
    p_company_id TEXT,
    p_date_from DATE,
    p_date_to DATE
)
RETURNS TABLE (
    category_id TEXT,
    total_products INTEGER,
    total_orders INTEGER,
    total_revenue DECIMAL(15,2),
    avg_price DECIMAL(15,2),
    total_visits INTEGER
) AS $$
BEGIN
    RETURN QUERY
    WITH category_sales AS (
        SELECT 
            p.category_id,
            COUNT(DISTINCT p.mlb_id)::INTEGER as product_count,
            COUNT(DISTINCT o.ml_order_id)::INTEGER as order_count,
            COALESCE(SUM(
                (SELECT SUM((item->>'quantity')::INTEGER * (item->>'unit_price')::DECIMAL)
                 FROM jsonb_array_elements(o.order_items) as item
                 WHERE item->>'item_id' = p.mlb_id)
            ), 0) as revenue,
            AVG(p.price) as avg_price
        FROM ml_products p
        LEFT JOIN ml_orders o ON o.company_id = p.company_id
            AND o.date_created::DATE BETWEEN p_date_from AND p_date_to
            AND EXISTS (
                SELECT 1 FROM jsonb_array_elements(o.order_items) as item
                WHERE item->>'item_id' = p.mlb_id
            )
        WHERE p.company_id = p_company_id
        GROUP BY p.category_id
    ),
    category_visits AS (
        SELECT 
            p.category_id,
            COALESCE(SUM(v.total_visits), 0)::INTEGER as visit_count
        FROM ml_products p
        LEFT JOIN ml_visits v ON v.company_id = p.company_id 
            AND v.item_id = p.mlb_id
            AND v.date BETWEEN p_date_from AND p_date_to
        WHERE p.company_id = p_company_id
        GROUP BY p.category_id
    )
    SELECT 
        cs.category_id,
        cs.product_count,
        cs.order_count,
        cs.revenue,
        cs.avg_price,
        COALESCE(cv.visit_count, 0)
    FROM category_sales cs
    LEFT JOIN category_visits cv ON cv.category_id = cs.category_id
    ORDER BY cs.revenue DESC;
END;
$$ LANGUAGE plpgsql;

-- Comentários nas tabelas
COMMENT ON TABLE ml_products IS 'Produtos sincronizados do Mercado Livre';
COMMENT ON TABLE ml_orders IS 'Pedidos sincronizados do Mercado Livre';
COMMENT ON TABLE ml_visits IS 'Visitas aos produtos sincronizadas do Mercado Livre';

COMMENT ON FUNCTION get_sales_metrics IS 'Calcula métricas de vendas para um período específico';
COMMENT ON FUNCTION get_low_stock_products IS 'Retorna produtos com estoque baixo';
COMMENT ON FUNCTION get_category_performance IS 'Análise de performance por categoria';
