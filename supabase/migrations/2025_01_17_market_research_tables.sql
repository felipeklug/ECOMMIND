-- Market Research Tables Migration
-- Creates tables for storing market research data and alerts

-- Market Research Alerts Table
create table if not exists market_research_alerts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  type text not null check (type in ('price', 'competitor', 'trend', 'inventory', 'review')),
  frequency text not null check (frequency in ('realtime', 'daily', 'weekly')),
  conditions text not null,
  keywords text[] default '{}',
  category text,
  status text not null default 'active' check (status in ('active', 'paused')),
  last_triggered timestamptz,
  trigger_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Market Research Changes Table
create table if not exists market_research_changes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  type text not null check (type in ('price_drop', 'new_competitor', 'trend_spike', 'stock_out', 'review_change')),
  title text not null,
  description text not null,
  impact text not null default 'medium' check (impact in ('high', 'medium', 'low')),
  category text not null default 'general',
  action_required boolean default false,
  metadata jsonb default '{}',
  timestamp timestamptz default now(),
  created_at timestamptz default now()
);

-- Market Research Sync Table
create table if not exists market_research_sync (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  last_sync timestamptz,
  status text not null default 'pending' check (status in ('pending', 'running', 'completed', 'failed')),
  records_processed integer default 0,
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Market Research Cache Table (for storing ML API responses)
create table if not exists market_research_cache (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  cache_key text not null,
  cache_data jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists idx_market_research_alerts_company_id on market_research_alerts(company_id);
create index if not exists idx_market_research_alerts_status on market_research_alerts(status);
create index if not exists idx_market_research_alerts_type on market_research_alerts(type);

create index if not exists idx_market_research_changes_company_id on market_research_changes(company_id);
create index if not exists idx_market_research_changes_timestamp on market_research_changes(timestamp desc);
create index if not exists idx_market_research_changes_type on market_research_changes(type);
create index if not exists idx_market_research_changes_impact on market_research_changes(impact);

create index if not exists idx_market_research_sync_company_id on market_research_sync(company_id);
create index if not exists idx_market_research_sync_status on market_research_sync(status);

create index if not exists idx_market_research_cache_company_id on market_research_cache(company_id);
create index if not exists idx_market_research_cache_key on market_research_cache(cache_key);
create index if not exists idx_market_research_cache_expires on market_research_cache(expires_at);

-- RLS Policies
alter table market_research_alerts enable row level security;
alter table market_research_changes enable row level security;
alter table market_research_sync enable row level security;
alter table market_research_cache enable row level security;

-- Alerts policies
create policy "Users can view their company's market research alerts"
  on market_research_alerts for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can create market research alerts for their company"
  on market_research_alerts for insert
  with check (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can update their company's market research alerts"
  on market_research_alerts for update
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can delete their company's market research alerts"
  on market_research_alerts for delete
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Changes policies
create policy "Users can view their company's market research changes"
  on market_research_changes for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can create market research changes for their company"
  on market_research_changes for insert
  with check (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Sync policies
create policy "Users can view their company's market research sync status"
  on market_research_sync for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can update their company's market research sync status"
  on market_research_sync for all
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Cache policies
create policy "Users can view their company's market research cache"
  on market_research_cache for select
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

create policy "Users can manage their company's market research cache"
  on market_research_cache for all
  using (
    company_id in (
      select company_id from user_companies 
      where user_id = auth.uid()
    )
  );

-- Functions for cache cleanup
create or replace function cleanup_expired_market_research_cache()
returns void
language plpgsql
security definer
as $$
begin
  delete from market_research_cache 
  where expires_at < now();
end;
$$;

-- Function to update alert trigger count
create or replace function increment_alert_trigger_count(alert_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update market_research_alerts 
  set 
    trigger_count = trigger_count + 1,
    last_triggered = now(),
    updated_at = now()
  where id = alert_id;
end;
$$;

-- Function to create market change from alert
create or replace function create_market_change_from_alert(
  p_company_id uuid,
  p_alert_id uuid,
  p_type text,
  p_title text,
  p_description text,
  p_impact text default 'medium',
  p_category text default 'general',
  p_action_required boolean default false,
  p_metadata jsonb default '{}'
)
returns uuid
language plpgsql
security definer
as $$
declare
  change_id uuid;
begin
  -- Create the market change
  insert into market_research_changes (
    company_id,
    type,
    title,
    description,
    impact,
    category,
    action_required,
    metadata
  ) values (
    p_company_id,
    p_type,
    p_title,
    p_description,
    p_impact,
    p_category,
    p_action_required,
    p_metadata
  ) returning id into change_id;
  
  -- Update the alert trigger count
  perform increment_alert_trigger_count(p_alert_id);
  
  return change_id;
end;
$$;

-- Trigger to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_market_research_alerts_updated_at
  before update on market_research_alerts
  for each row execute function update_updated_at_column();

create trigger update_market_research_sync_updated_at
  before update on market_research_sync
  for each row execute function update_updated_at_column();

-- Comments for documentation
comment on table market_research_alerts is 'Stores user-configured alerts for market monitoring';
comment on table market_research_changes is 'Stores detected market changes and events';
comment on table market_research_sync is 'Tracks synchronization status with ML API';
comment on table market_research_cache is 'Caches ML API responses to reduce API calls';

comment on function cleanup_expired_market_research_cache() is 'Removes expired cache entries';
comment on function increment_alert_trigger_count(uuid) is 'Increments trigger count for an alert';
comment on function create_market_change_from_alert(uuid, uuid, text, text, text, text, text, boolean, jsonb) is 'Creates a market change record from an alert trigger';
