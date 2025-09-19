-- Kanban Pós-Oportunidade Migration
-- Sistema completo de acompanhamento de produtos do desenvolvimento ao lançamento

-- Cards de produtos (pipeline pós-oportunidade)
create table if not exists product_cards (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  
  -- Identificação
  sku_interno text not null,
  categoria_id text not null,
  titulo_proposto text not null,
  mlb_id text, -- Preenchido após publicação
  
  -- Estado do card
  estado text not null default 'CRIAR_ANUNCIO' check (estado in ('CRIAR_ANUNCIO', 'VALIDAR_TITULO', 'ACOMPANHAR')),
  status_semaforo text default 'PENDENTE' check (status_semaforo in ('VERDE', 'AMARELO', 'VERMELHO', 'PENDENTE')),
  
  -- Dados do produto
  atributos_chave jsonb default '{}',
  data_publicacao date,
  data_estoque_disponivel date,
  
  -- Financeiro
  preco_alvo decimal(10,2) not null,
  cmv_definitivo decimal(10,2) not null,
  aliquota_impostos decimal(5,4) default 0.14, -- 14%
  frete_medio decimal(10,2) default 0,
  
  -- Projeções
  vendas_mensais_proj integer,
  conversao_proj decimal(5,4), -- Ex: 0.0085 = 0.85%
  
  -- Benchmark de título
  bench_titulo_score integer,
  bench_titulo_faltantes text[] default '{}',
  bench_titulo_sugestao_ordem text,
  
  -- Metadados
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- MLBs de referência para benchmark
create table if not exists card_mlb_refs (
  card_id uuid not null references product_cards(id) on delete cascade,
  mlb_ref text not null,
  titulo_ref text,
  atributos_ref jsonb default '{}',
  added_at timestamptz default now(),
  primary key (card_id, mlb_ref)
);

-- Métricas periódicas dos cards
create table if not exists card_metricas (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references product_cards(id) on delete cascade,
  
  -- Período
  periodo_inicio date not null,
  periodo_fim date not null,
  
  -- Métricas coletadas
  visitas integer,
  vendas integer,
  gmv decimal(10,2),
  cancelamentos integer,
  devolucoes integer,
  
  -- Métricas calculadas
  conversao decimal(5,4), -- vendas / visitas
  ticket_medio decimal(10,2), -- gmv / vendas
  taxa_cancelamento decimal(5,4), -- cancelamentos / vendas
  taxa_devolucao decimal(5,4), -- devolucoes / vendas
  
  -- Status
  status_semaforo text check (status_semaforo in ('VERDE', 'AMARELO', 'VERMELHO', 'PENDENTE')),
  
  -- Comparação com projeção
  performance_vendas decimal(5,4), -- vendas_reais / vendas_proj
  performance_conversao decimal(5,4), -- conversao_real / conversao_proj
  
  created_at timestamptz default now(),
  
  unique(card_id, periodo_inicio, periodo_fim)
);

-- Checkpoints automáticos (D+30, D+60, D+90)
create table if not exists card_checkpoints (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references product_cards(id) on delete cascade,
  
  -- Checkpoint
  tipo text not null check (tipo in ('D+30', 'D+60', 'D+90')),
  data_checkpoint date not null,
  executado boolean default false,
  
  -- Resultado do checkpoint
  status_resultado text check (status_resultado in ('VERDE', 'AMARELO', 'VERMELHO')),
  observacoes text,
  metricas_snapshot jsonb default '{}',
  
  created_at timestamptz default now(),
  executed_at timestamptz,
  
  unique(card_id, tipo)
);

-- Snapshots de sold_quantity para tracking de mercado
create table if not exists market_sold_quantity_snapshots (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  
  -- Item
  mlb_id text not null,
  categoria_id text,
  titulo text,
  preco decimal(10,2),
  sold_quantity integer not null,
  available_quantity integer,
  
  -- Seller info
  seller_id text,
  seller_nickname text,
  is_official_store boolean default false,
  
  -- Snapshot
  snapshot_date date not null,
  created_at timestamptz default now(),
  
  unique(company_id, mlb_id, snapshot_date)
);

-- Configurações de limiares para semaforização
create table if not exists semaforo_config (
  company_id uuid primary key references companies(id) on delete cascade,
  
  -- Limiares para VERDE
  vendas_min_percent decimal(5,4) default 0.90, -- 90% da meta
  conversao_min_percent decimal(5,4) default 0.90, -- 90% da meta
  
  -- Limiares para VERMELHO
  vendas_critico_percent decimal(5,4) default 0.70, -- 70% da meta
  conversao_critico_percent decimal(5,4) default 0.70, -- 70% da meta
  cancelamento_max_percent decimal(5,4) default 0.15, -- 15% máximo
  devolucao_max_percent decimal(5,4) default 0.10, -- 10% máximo
  
  updated_at timestamptz default now()
);

-- Índices para performance
create index if not exists idx_product_cards_company_id on product_cards(company_id);
create index if not exists idx_product_cards_estado on product_cards(estado);
create index if not exists idx_product_cards_status_semaforo on product_cards(status_semaforo);
create index if not exists idx_product_cards_mlb_id on product_cards(mlb_id);

create index if not exists idx_card_metricas_card_id on card_metricas(card_id);
create index if not exists idx_card_metricas_periodo on card_metricas(periodo_inicio, periodo_fim);

create index if not exists idx_card_checkpoints_card_id on card_checkpoints(card_id);
create index if not exists idx_card_checkpoints_data on card_checkpoints(data_checkpoint);
create index if not exists idx_card_checkpoints_executado on card_checkpoints(executado);

create index if not exists idx_market_snapshots_company_id on market_sold_quantity_snapshots(company_id);
create index if not exists idx_market_snapshots_mlb_id on market_sold_quantity_snapshots(mlb_id);
create index if not exists idx_market_snapshots_date on market_sold_quantity_snapshots(snapshot_date);

-- RLS Policies
alter table product_cards enable row level security;
alter table card_mlb_refs enable row level security;
alter table card_metricas enable row level security;
alter table card_checkpoints enable row level security;
alter table market_sold_quantity_snapshots enable row level security;
alter table semaforo_config enable row level security;

-- Product cards policies
create policy "Users can view their company's product cards"
  on product_cards for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can manage their company's product cards"
  on product_cards for all
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- MLB refs policies
create policy "Users can view their company's MLB refs"
  on card_mlb_refs for select
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can manage their company's MLB refs"
  on card_mlb_refs for all
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

-- Metrics policies
create policy "Users can view their company's card metrics"
  on card_metricas for select
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can manage their company's card metrics"
  on card_metricas for all
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

-- Checkpoints policies
create policy "Users can view their company's checkpoints"
  on card_checkpoints for select
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can manage their company's checkpoints"
  on card_checkpoints for all
  using (
    card_id in (
      select id from product_cards
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

-- Market snapshots policies
create policy "Users can view their company's market snapshots"
  on market_sold_quantity_snapshots for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can manage their company's market snapshots"
  on market_sold_quantity_snapshots for all
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Semaforo config policies
create policy "Users can view their company's semaforo config"
  on semaforo_config for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can manage their company's semaforo config"
  on semaforo_config for all
  using (
    company_id in (
      select company_id from user_companies
      where user_id = auth.uid()
    )
  );

-- Functions for automation

-- Function to create checkpoints when card is published
create or replace function create_card_checkpoints()
returns trigger
language plpgsql
as $$
begin
  -- Only create checkpoints when mlb_id is set (published) and data_publicacao is set
  if new.mlb_id is not null and new.data_publicacao is not null and
     (old.mlb_id is null or old.data_publicacao is null) then

    -- Create D+30 checkpoint
    insert into card_checkpoints (card_id, tipo, data_checkpoint)
    values (new.id, 'D+30', new.data_publicacao + interval '30 days');

    -- Create D+60 checkpoint
    insert into card_checkpoints (card_id, tipo, data_checkpoint)
    values (new.id, 'D+60', new.data_publicacao + interval '60 days');

    -- Create D+90 checkpoint
    insert into card_checkpoints (card_id, tipo, data_checkpoint)
    values (new.id, 'D+90', new.data_publicacao + interval '90 days');

    -- Update card state to ACOMPANHAR
    new.estado := 'ACOMPANHAR';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

-- Trigger for automatic checkpoint creation
create trigger create_card_checkpoints_trigger
  before update on product_cards
  for each row execute function create_card_checkpoints();

-- Function to calculate semaforo status
create or replace function calculate_semaforo_status(
  p_card_id uuid,
  p_vendas_reais integer,
  p_conversao_real decimal,
  p_taxa_cancelamento decimal,
  p_taxa_devolucao decimal
)
returns text
language plpgsql
as $$
declare
  card_record product_cards%rowtype;
  config_record semaforo_config%rowtype;
  performance_vendas decimal;
  performance_conversao decimal;
begin
  -- Get card data
  select * into card_record from product_cards where id = p_card_id;

  -- Get company config
  select * into config_record from semaforo_config where company_id = card_record.company_id;

  -- Use default config if not found
  if config_record is null then
    config_record.vendas_min_percent := 0.90;
    config_record.conversao_min_percent := 0.90;
    config_record.vendas_critico_percent := 0.70;
    config_record.conversao_critico_percent := 0.70;
    config_record.cancelamento_max_percent := 0.15;
    config_record.devolucao_max_percent := 0.10;
  end if;

  -- Calculate performance ratios
  if card_record.vendas_mensais_proj > 0 then
    performance_vendas := p_vendas_reais::decimal / card_record.vendas_mensais_proj;
  else
    performance_vendas := 0;
  end if;

  if card_record.conversao_proj > 0 then
    performance_conversao := p_conversao_real / card_record.conversao_proj;
  else
    performance_conversao := 0;
  end if;

  -- Check for VERMELHO conditions
  if performance_vendas < config_record.vendas_critico_percent or
     performance_conversao < config_record.conversao_critico_percent or
     coalesce(p_taxa_cancelamento, 0) > config_record.cancelamento_max_percent or
     coalesce(p_taxa_devolucao, 0) > config_record.devolucao_max_percent then
    return 'VERMELHO';
  end if;

  -- Check for VERDE conditions
  if performance_vendas >= config_record.vendas_min_percent and
     performance_conversao >= config_record.conversao_min_percent then
    return 'VERDE';
  end if;

  -- Default to AMARELO
  return 'AMARELO';
end;
$$;

-- Function to update card metrics and semaforo
create or replace function update_card_metrics()
returns trigger
language plpgsql
as $$
declare
  semaforo_status text;
begin
  -- Calculate conversao
  if new.visitas > 0 and new.vendas is not null then
    new.conversao := new.vendas::decimal / new.visitas;
  end if;

  -- Calculate ticket_medio
  if new.vendas > 0 and new.gmv is not null then
    new.ticket_medio := new.gmv / new.vendas;
  end if;

  -- Calculate taxa_cancelamento
  if new.vendas > 0 and new.cancelamentos is not null then
    new.taxa_cancelamento := new.cancelamentos::decimal / new.vendas;
  end if;

  -- Calculate taxa_devolucao
  if new.vendas > 0 and new.devolucoes is not null then
    new.taxa_devolucao := new.devolucoes::decimal / new.vendas;
  end if;

  -- Calculate semaforo status
  semaforo_status := calculate_semaforo_status(
    new.card_id,
    coalesce(new.vendas, 0),
    coalesce(new.conversao, 0),
    coalesce(new.taxa_cancelamento, 0),
    coalesce(new.taxa_devolucao, 0)
  );

  new.status_semaforo := semaforo_status;

  -- Update card status
  update product_cards
  set status_semaforo = semaforo_status, updated_at = now()
  where id = new.card_id;

  return new;
end;
$$;

-- Trigger for automatic metrics calculation
create trigger update_card_metrics_trigger
  before insert or update on card_metricas
  for each row execute function update_card_metrics();

-- Function to execute pending checkpoints
create or replace function execute_pending_checkpoints()
returns void
language plpgsql
security definer
as $$
declare
  checkpoint_record card_checkpoints%rowtype;
  card_record product_cards%rowtype;
  metrics_record card_metricas%rowtype;
  semaforo_status text;
begin
  -- Process all pending checkpoints that are due
  for checkpoint_record in
    select * from card_checkpoints
    where executado = false
    and data_checkpoint <= current_date
  loop
    -- Get card data
    select * into card_record from product_cards where id = checkpoint_record.card_id;

    -- Get latest metrics for the card
    select * into metrics_record
    from card_metricas
    where card_id = checkpoint_record.card_id
    order by periodo_fim desc
    limit 1;

    -- Determine checkpoint status
    if metrics_record is not null then
      semaforo_status := metrics_record.status_semaforo;
    else
      semaforo_status := 'PENDENTE';
    end if;

    -- Update checkpoint
    update card_checkpoints
    set
      executado = true,
      executed_at = now(),
      status_resultado = semaforo_status,
      metricas_snapshot = jsonb_build_object(
        'vendas', coalesce(metrics_record.vendas, 0),
        'gmv', coalesce(metrics_record.gmv, 0),
        'conversao', coalesce(metrics_record.conversao, 0),
        'ticket_medio', coalesce(metrics_record.ticket_medio, 0)
      ),
      observacoes = case
        when semaforo_status = 'VERMELHO' then 'Checkpoint crítico - performance abaixo do esperado'
        when semaforo_status = 'AMARELO' then 'Checkpoint de atenção - performance moderada'
        when semaforo_status = 'VERDE' then 'Checkpoint positivo - performance dentro da meta'
        else 'Checkpoint executado - aguardando dados'
      end
    where id = checkpoint_record.id;

  end loop;
end;
$$;

-- Function to create card from opportunity
create or replace function create_card_from_opportunity(
  p_company_id uuid,
  p_opportunity_data jsonb,
  p_created_by uuid
)
returns uuid
language plpgsql
security definer
as $$
declare
  card_id uuid;
  sku_interno text;
begin
  -- Generate SKU interno
  sku_interno := 'SKU-' || extract(year from now()) || '-' ||
                 lpad(extract(month from now())::text, 2, '0') || '-' ||
                 lpad(nextval('sku_sequence')::text, 4, '0');

  -- Create the card
  insert into product_cards (
    company_id,
    sku_interno,
    categoria_id,
    titulo_proposto,
    atributos_chave,
    preco_alvo,
    cmv_definitivo,
    vendas_mensais_proj,
    conversao_proj,
    created_by,
    estado
  ) values (
    p_company_id,
    sku_interno,
    p_opportunity_data->>'categoryId',
    p_opportunity_data->>'title',
    jsonb_build_object(
      'brand', p_opportunity_data->>'brand',
      'model', p_opportunity_data->>'model',
      'capacity', p_opportunity_data->>'capacity'
    ),
    (p_opportunity_data->'competition'->>'averagePrice')::decimal,
    (p_opportunity_data->'competition'->>'averagePrice')::decimal * 0.7, -- Estimate 70% CMV
    100, -- Default monthly projection
    0.0085, -- Default 0.85% conversion
    p_created_by,
    'CRIAR_ANUNCIO'
  ) returning id into card_id;

  return card_id;
end;
$$;

-- Create sequence for SKU generation
create sequence if not exists sku_sequence start 1;

-- Comments for documentation
comment on table product_cards is 'Cards de produtos no pipeline pós-oportunidade';
comment on table card_mlb_refs is 'MLBs de referência para benchmark de título';
comment on table card_metricas is 'Métricas periódicas dos cards publicados';
comment on table card_checkpoints is 'Checkpoints automáticos D+30/60/90';
comment on table market_sold_quantity_snapshots is 'Snapshots de sold_quantity para tracking de mercado';
comment on table semaforo_config is 'Configurações de limiares para semaforização';

comment on function create_card_checkpoints() is 'Cria checkpoints automáticos quando card é publicado';
comment on function calculate_semaforo_status(uuid, integer, decimal, decimal, decimal) is 'Calcula status do semáforo baseado nas métricas';
comment on function update_card_metrics() is 'Atualiza métricas calculadas automaticamente';
comment on function execute_pending_checkpoints() is 'Executa checkpoints pendentes (job diário)';
comment on function create_card_from_opportunity(uuid, jsonb, uuid) is 'Cria card a partir de oportunidade de mercado';
