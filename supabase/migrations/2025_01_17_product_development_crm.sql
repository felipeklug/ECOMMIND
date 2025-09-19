-- Product Development CRM/Kanban Migration
-- Creates tables for managing product development pipeline

-- Product Development Pipeline Stages
create table if not exists product_pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  order_index integer not null,
  color text default '#6b7280',
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Insert default pipeline stages
insert into product_pipeline_stages (name, order_index, color, description) values
  ('Ideias Detectadas', 1, '#ef4444', 'Oportunidades identificadas automaticamente'),
  ('Analisar Viabilidade', 2, '#f59e0b', 'Análise de custos e viabilidade financeira'),
  ('Aprovar p/ Desenvolvimento', 3, '#3b82f6', 'Aprovação baseada em payback'),
  ('Marketing de Produto', 4, '#8b5cf6', 'Definição de CMV e estratégia'),
  ('Aguardando Estoque', 5, '#06b6d4', 'Aguardando chegada do estoque'),
  ('Criar Anúncio', 6, '#10b981', 'Criação e publicação do anúncio'),
  ('Monitorar Lançamento', 7, '#84cc16', 'Acompanhamento pós-lançamento');

-- Product Development Items
create table if not exists product_development_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  stage_id uuid not null references product_pipeline_stages(id),
  
  -- Product identification
  title text not null,
  brand text,
  model text,
  variation text,
  category_id text,
  
  -- Market data
  market_data jsonb default '{}', -- stores original opportunity data
  reference_links text[] default '{}',
  competitor_analysis jsonb default '{}',
  
  -- Financial data
  target_price decimal(10,2),
  cmv decimal(10,2), -- Custo da Mercadoria Vendida
  tax_rate decimal(5,2) default 0, -- Tax percentage
  average_shipping decimal(10,2) default 0,
  
  -- Projections
  monthly_demand integer,
  demand_justification text,
  initial_lot_size integer,
  setup_cost decimal(10,2) default 0,
  
  -- Calculated metrics (updated via triggers)
  gross_margin decimal(10,2),
  margin_percentage decimal(5,2),
  investment decimal(10,2),
  monthly_margin decimal(10,2),
  payback_months decimal(5,2),
  
  -- Status and dates
  status text default 'active' check (status in ('active', 'approved', 'rejected', 'completed', 'cancelled')),
  expected_stock_date date,
  actual_stock_date date,
  launch_date date,
  
  -- Approval
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  rejection_reason text,
  
  -- Metadata
  created_by uuid references auth.users(id),
  assigned_to uuid references auth.users(id),
  priority text default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  tags text[] default '{}',
  notes text,
  
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Product Development Comments/Activity Log
create table if not exists product_development_comments (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references product_development_items(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  comment text not null,
  comment_type text default 'comment' check (comment_type in ('comment', 'status_change', 'stage_change', 'approval', 'rejection')),
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Market Research Snapshots (for tracking sold_quantity changes)
create table if not exists market_research_snapshots (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  item_id text not null, -- ML item ID
  category_id text,
  brand text,
  model text,
  price decimal(10,2),
  sold_quantity integer,
  available_quantity integer,
  seller_id text,
  snapshot_date date not null,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists idx_product_development_items_company_id on product_development_items(company_id);
create index if not exists idx_product_development_items_stage_id on product_development_items(stage_id);
create index if not exists idx_product_development_items_status on product_development_items(status);
create index if not exists idx_product_development_items_assigned_to on product_development_items(assigned_to);
create index if not exists idx_product_development_items_created_by on product_development_items(created_by);

create index if not exists idx_product_development_comments_item_id on product_development_comments(item_id);
create index if not exists idx_product_development_comments_user_id on product_development_comments(user_id);

create index if not exists idx_market_research_snapshots_company_id on market_research_snapshots(company_id);
create index if not exists idx_market_research_snapshots_item_id on market_research_snapshots(item_id);
create index if not exists idx_market_research_snapshots_date on market_research_snapshots(snapshot_date);

-- RLS Policies
alter table product_pipeline_stages enable row level security;
alter table product_development_items enable row level security;
alter table product_development_comments enable row level security;
alter table market_research_snapshots enable row level security;

-- Pipeline stages are public (read-only)
create policy "Pipeline stages are viewable by all authenticated users"
  on product_pipeline_stages for select
  to authenticated
  using (true);

-- Product development items policies
create policy "Users can view their company's product development items"
  on product_development_items for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can create product development items for their company"
  on product_development_items for insert
  with check (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can update their company's product development items"
  on product_development_items for update
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can delete their company's product development items"
  on product_development_items for delete
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Comments policies
create policy "Users can view comments on their company's items"
  on product_development_comments for select
  using (
    item_id in (
      select id from product_development_items
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can create comments on their company's items"
  on product_development_comments for insert
  with check (
    item_id in (
      select id from product_development_items
      where company_id in (
        select company_id from user_companies 
        where user_id = auth.uid()
      )
    )
  );

-- Snapshots policies
create policy "Users can view their company's market research snapshots"
  on market_research_snapshots for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can manage their company's market research snapshots"
  on market_research_snapshots for all
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Functions for automatic calculations
create or replace function calculate_product_metrics()
returns trigger
language plpgsql
as $$
begin
  -- Calculate gross margin
  if new.target_price is not null and new.cmv is not null then
    new.gross_margin := new.target_price * (1 - coalesce(new.tax_rate, 0) / 100) - new.cmv - coalesce(new.average_shipping, 0);
    
    -- Calculate margin percentage
    if new.target_price > 0 then
      new.margin_percentage := (new.gross_margin / new.target_price) * 100;
    end if;
    
    -- Calculate monthly margin
    if new.monthly_demand is not null then
      new.monthly_margin := new.gross_margin * new.monthly_demand;
    end if;
    
    -- Calculate investment
    new.investment := coalesce(new.cmv, 0) * coalesce(new.initial_lot_size, 0) + coalesce(new.setup_cost, 0);
    
    -- Calculate payback months
    if new.monthly_margin > 0 and new.investment > 0 then
      new.payback_months := new.investment / new.monthly_margin;
    end if;
  end if;
  
  new.updated_at := now();
  return new;
end;
$$;

-- Trigger for automatic calculations
create trigger calculate_product_metrics_trigger
  before insert or update on product_development_items
  for each row execute function calculate_product_metrics();

-- Function to auto-approve based on payback
create or replace function auto_approve_product()
returns trigger
language plpgsql
as $$
begin
  -- Auto-approve if payback <= 6 months and moving to "Aprovar p/ Desenvolvimento" stage
  if new.stage_id = (select id from product_pipeline_stages where name = 'Aprovar p/ Desenvolvimento') 
     and new.payback_months <= 6 
     and new.payback_months > 0
     and old.status != 'approved' then
    
    new.status := 'approved';
    new.approved_at := now();
    
    -- Add comment about auto-approval
    insert into product_development_comments (item_id, user_id, comment, comment_type, metadata)
    values (
      new.id,
      coalesce(new.created_by, auth.uid()),
      format('Produto aprovado automaticamente - Payback: %.1f meses', new.payback_months),
      'approval',
      jsonb_build_object('auto_approved', true, 'payback_months', new.payback_months)
    );
  end if;
  
  return new;
end;
$$;

-- Trigger for auto-approval
create trigger auto_approve_product_trigger
  before update on product_development_items
  for each row execute function auto_approve_product();

-- Function to move items based on dates
create or replace function auto_move_items_by_date()
returns void
language plpgsql
security definer
as $$
begin
  -- Move items to "Criar Anúncio" when stock date arrives
  update product_development_items
  set 
    stage_id = (select id from product_pipeline_stages where name = 'Criar Anúncio'),
    updated_at = now()
  where 
    stage_id = (select id from product_pipeline_stages where name = 'Aguardando Estoque')
    and expected_stock_date <= current_date
    and status = 'approved';
    
  -- Add comments for moved items
  insert into product_development_comments (item_id, user_id, comment, comment_type)
  select 
    id,
    created_by,
    'Item movido automaticamente - Data de estoque atingida',
    'stage_change'
  from product_development_items
  where 
    stage_id = (select id from product_pipeline_stages where name = 'Criar Anúncio')
    and expected_stock_date = current_date;
end;
$$;

-- Function to create snapshot from opportunity
create or replace function create_product_from_opportunity(
  p_company_id uuid,
  p_opportunity_data jsonb,
  p_created_by uuid
)
returns uuid
language plpgsql
security definer
as $$
declare
  item_id uuid;
begin
  insert into product_development_items (
    company_id,
    stage_id,
    title,
    brand,
    model,
    variation,
    category_id,
    market_data,
    target_price,
    monthly_demand,
    demand_justification,
    created_by,
    priority
  ) values (
    p_company_id,
    (select id from product_pipeline_stages where name = 'Ideias Detectadas'),
    p_opportunity_data->>'title',
    p_opportunity_data->>'brand',
    p_opportunity_data->>'model',
    p_opportunity_data->>'capacity',
    p_opportunity_data->>'categoryId',
    p_opportunity_data,
    (p_opportunity_data->'competition'->>'averagePrice')::decimal,
    100, -- Default monthly demand
    'Oportunidade detectada automaticamente pelo sistema',
    p_created_by,
    case 
      when (p_opportunity_data->>'score')::integer >= 70 then 'high'
      when (p_opportunity_data->>'score')::integer >= 40 then 'medium'
      else 'low'
    end
  ) returning id into item_id;
  
  -- Add initial comment
  insert into product_development_comments (item_id, user_id, comment, comment_type, metadata)
  values (
    item_id,
    p_created_by,
    format('Oportunidade criada automaticamente - Score: %s', p_opportunity_data->>'score'),
    'comment',
    jsonb_build_object('source', 'auto_detection', 'score', p_opportunity_data->>'score')
  );
  
  return item_id;
end;
$$;

-- Comments for documentation
comment on table product_pipeline_stages is 'Defines the stages of the product development pipeline';
comment on table product_development_items is 'Stores product development opportunities and their progress';
comment on table product_development_comments is 'Activity log and comments for product development items';
comment on table market_research_snapshots is 'Historical snapshots for tracking market changes';

comment on function calculate_product_metrics() is 'Automatically calculates financial metrics for product development items';
comment on function auto_approve_product() is 'Automatically approves products with payback <= 6 months';
comment on function auto_move_items_by_date() is 'Moves items between stages based on dates';
comment on function create_product_from_opportunity(uuid, jsonb, uuid) is 'Creates a product development item from a market opportunity';
