-- Mercado Livre Integration Enhancements
-- Version: 1.1.0
-- Date: 2025-01-17

-- Add ML-specific fields to products table
alter table if exists products 
add column if not exists meli_category_name text,
add column if not exists meli_listing_type text,
add column if not exists meli_condition text default 'new',
add column if not exists meli_permalink text,
add column if not exists meli_health integer,
add column if not exists meli_catalog_product_id text;

-- Create product variations table for ML variants
create table if not exists product_variations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  parent_sku text not null,
  variation_sku text not null,
  meli_variation_id text,
  variation_attributes jsonb not null default '{}',
  price decimal(10,2),
  available_quantity integer default 0,
  picture_ids text[],
  active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Constraints
  constraint product_variations_company_parent_sku_fkey 
    foreign key (company_id, parent_sku) 
    references products(company_id, sku) 
    on delete cascade,
  constraint product_variations_unique_variation 
    unique (company_id, parent_sku, variation_sku),
  constraint product_variations_unique_meli_variation 
    unique (company_id, meli_variation_id)
);

-- Create sync history table for audit trails
create table if not exists meli_sync_history (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  sync_type text not null check (sync_type in ('orders', 'listings', 'inventory', 'fees', 'full')),
  sync_direction text not null check (sync_direction in ('to_ml', 'from_ml', 'bidirectional')),
  status text not null check (status in ('started', 'completed', 'failed', 'partial')),
  started_at timestamp with time zone not null default now(),
  completed_at timestamp with time zone,
  items_processed integer default 0,
  items_successful integer default 0,
  items_failed integer default 0,
  error_details jsonb,
  metadata jsonb default '{}',
  
  -- Indexes
  constraint meli_sync_history_company_id_idx 
    foreign key (company_id) references companies(id)
);

-- Create ML categories cache table
create table if not exists meli_categories_cache (
  id text primary key, -- ML category ID
  name text not null,
  parent_id text,
  path_from_root jsonb, -- Array of category path
  attributes jsonb default '{}', -- Required attributes for this category
  listing_types text[] default '{}', -- Available listing types
  shipping_modes text[] default '{}', -- Available shipping modes
  cached_at timestamp with time zone default now(),
  expires_at timestamp with time zone default (now() + interval '7 days'),
  
  -- Self-referential foreign key for parent
  constraint meli_categories_cache_parent_fkey 
    foreign key (parent_id) references meli_categories_cache(id)
);

-- Create ML questions table for customer questions
create table if not exists meli_questions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  meli_question_id text not null,
  meli_item_id text not null,
  internal_sku text,
  question_text text not null,
  answer_text text,
  status text not null check (status in ('unanswered', 'answered', 'closed')),
  date_created timestamp with time zone not null,
  date_answered timestamp with time zone,
  buyer_id text,
  buyer_nickname text,
  auto_answered boolean default false,
  metadata jsonb default '{}',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Constraints
  constraint meli_questions_unique_question 
    unique (company_id, meli_question_id),
  constraint meli_questions_company_sku_fkey 
    foreign key (company_id, internal_sku) 
    references products(company_id, sku) 
    on delete set null
);

-- Enhance meli_listing_mapping table
alter table if exists meli_listing_mapping
add column if not exists category_id text,
add column if not exists health_score integer,
add column if not exists auto_sync_inventory boolean default true,
add column if not exists auto_sync_price boolean default true,
add column if not exists sync_errors jsonb default '{}',
add column if not exists last_error_at timestamp with time zone;

-- Create performance indexes
create index if not exists idx_products_meli_id on products using btree ((attributes->>'meli_id'));
create index if not exists idx_products_meli_status on products using btree ((attributes->>'meli_status'));
create index if not exists idx_products_meli_category on products using btree ((attributes->>'meli_category_id'));

create index if not exists idx_product_variations_parent_sku on product_variations using btree (company_id, parent_sku);
create index if not exists idx_product_variations_meli_id on product_variations using btree (meli_variation_id);

create index if not exists idx_meli_sync_history_company_type on meli_sync_history using btree (company_id, sync_type);
create index if not exists idx_meli_sync_history_status on meli_sync_history using btree (status, started_at);

create index if not exists idx_meli_questions_company_status on meli_questions using btree (company_id, status);
create index if not exists idx_meli_questions_item_id on meli_questions using btree (meli_item_id);

create index if not exists idx_meli_listing_mapping_health on meli_listing_mapping using btree (company_id, health_score);
create index if not exists idx_meli_listing_mapping_sync_enabled on meli_listing_mapping using btree (company_id, sync_enabled);

-- Create updated_at triggers for new tables
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_product_variations_updated_at
  before update on product_variations
  for each row execute function update_updated_at_column();

create trigger update_meli_questions_updated_at
  before update on meli_questions
  for each row execute function update_updated_at_column();

-- Create RLS policies for new tables
alter table product_variations enable row level security;
alter table meli_sync_history enable row level security;
alter table meli_categories_cache enable row level security;
alter table meli_questions enable row level security;

-- Product variations policies
create policy "Users can view their company's product variations"
  on product_variations for select
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

create policy "Users can manage their company's product variations"
  on product_variations for all
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

-- Sync history policies
create policy "Users can view their company's sync history"
  on meli_sync_history for select
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

create policy "Users can create sync history for their company"
  on meli_sync_history for insert
  with check (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

-- Categories cache policies (read-only for all authenticated users)
create policy "Authenticated users can view categories cache"
  on meli_categories_cache for select
  to authenticated
  using (true);

-- Questions policies
create policy "Users can view their company's questions"
  on meli_questions for select
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

create policy "Users can manage their company's questions"
  on meli_questions for all
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

-- Create helpful views
create or replace view meli_product_summary as
select 
  p.company_id,
  p.sku,
  p.title,
  p.active,
  p.attributes->>'meli_id' as meli_id,
  p.attributes->>'meli_status' as meli_status,
  p.attributes->>'meli_health' as meli_health,
  (p.attributes->>'meli_available_quantity')::integer as available_quantity,
  (p.attributes->>'meli_sold_quantity')::integer as sold_quantity,
  (p.attributes->>'meli_price')::decimal as current_price,
  mlm.listing_type,
  mlm.sync_enabled,
  mlm.last_synced_at,
  mlm.health_score,
  count(pv.id) as variation_count
from products p
left join meli_listing_mapping mlm on p.company_id = mlm.company_id 
  and p.attributes->>'meli_id' = mlm.meli_id
left join product_variations pv on p.company_id = pv.company_id 
  and p.sku = pv.parent_sku
where p.attributes->>'meli_id' is not null
group by 
  p.company_id, p.sku, p.title, p.active, p.attributes,
  mlm.listing_type, mlm.sync_enabled, mlm.last_synced_at, mlm.health_score;

-- Grant permissions on new objects
grant usage on schema public to authenticated;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;

-- Add comments for documentation
comment on table product_variations is 'Stores ML product variations (size, color, etc.)';
comment on table meli_sync_history is 'Audit trail for all ML synchronization operations';
comment on table meli_categories_cache is 'Cached ML category information to reduce API calls';
comment on table meli_questions is 'Customer questions from ML marketplace';
comment on view meli_product_summary is 'Consolidated view of ML products with key metrics';

-- Insert some common ML categories for testing
insert into meli_categories_cache (id, name, parent_id, path_from_root, cached_at, expires_at)
values 
  ('MLB1051', 'Celulares e Smartphones', 'MLB1000', '["MLB1000", "MLB1051"]', now(), now() + interval '7 days'),
  ('MLB1000', 'Eletrônicos, Áudio e Vídeo', null, '["MLB1000"]', now(), now() + interval '7 days'),
  ('MLB1276', 'Esportes e Fitness', null, '["MLB1276"]', now(), now() + interval '7 days')
on conflict (id) do nothing;
