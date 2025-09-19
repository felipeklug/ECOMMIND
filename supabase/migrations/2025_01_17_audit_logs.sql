-- Audit Logs for Security Compliance
-- Version: 1.0.0
-- Date: 2025-01-17

-- Create audit logs table
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null check (resource_type in (
    'meli_token', 'meli_data', 'customer_data', 'sales_data', 'api_access', 'oauth_flow'
  )),
  resource_id text,
  details jsonb not null default '{}',
  ip_address inet,
  user_agent text,
  success boolean not null default true,
  error_message text,
  risk_level text not null check (risk_level in ('low', 'medium', 'high', 'critical')),
  timestamp timestamp with time zone not null default now(),
  session_id text,
  
  -- Indexes for performance
  constraint audit_logs_company_id_idx foreign key (company_id) references companies(id)
);

-- Create indexes for efficient querying
create index if not exists idx_audit_logs_company_timestamp on audit_logs using btree (company_id, timestamp desc);
create index if not exists idx_audit_logs_resource_type on audit_logs using btree (resource_type, timestamp desc);
create index if not exists idx_audit_logs_risk_level on audit_logs using btree (risk_level, timestamp desc);
create index if not exists idx_audit_logs_user_id on audit_logs using btree (user_id, timestamp desc);
create index if not exists idx_audit_logs_success on audit_logs using btree (success, timestamp desc);
create index if not exists idx_audit_logs_session_id on audit_logs using btree (session_id);

-- Create partial indexes for high-risk events
create index if not exists idx_audit_logs_high_risk on audit_logs using btree (company_id, timestamp desc) 
  where risk_level in ('high', 'critical');

create index if not exists idx_audit_logs_failed_operations on audit_logs using btree (company_id, timestamp desc) 
  where success = false;

-- Enable RLS
alter table audit_logs enable row level security;

-- RLS policies for audit logs
create policy "Users can view their company's audit logs"
  on audit_logs for select
  using (
    company_id in (
      select company_id from profiles 
      where id = auth.uid()
    )
  );

-- Only system can insert audit logs (no user insert policy)
create policy "System can insert audit logs"
  on audit_logs for insert
  with check (true); -- System-level inserts only

-- No update/delete policies - audit logs are immutable

-- Create function to automatically clean old audit logs (retention policy)
create or replace function cleanup_old_audit_logs()
returns void as $$
begin
  -- Delete audit logs older than 2 years, except critical ones (keep for 7 years)
  delete from audit_logs 
  where timestamp < now() - interval '2 years'
    and risk_level not in ('critical');
  
  -- Delete critical audit logs older than 7 years
  delete from audit_logs 
  where timestamp < now() - interval '7 years';
end;
$$ language plpgsql security definer;

-- Create function to get audit summary for a company
create or replace function get_audit_summary(
  p_company_id uuid,
  p_start_date timestamp with time zone default now() - interval '30 days',
  p_end_date timestamp with time zone default now()
)
returns table (
  total_events bigint,
  failed_events bigint,
  high_risk_events bigint,
  critical_events bigint,
  unique_users bigint,
  top_actions jsonb
) as $$
begin
  return query
  select 
    count(*) as total_events,
    count(*) filter (where success = false) as failed_events,
    count(*) filter (where risk_level = 'high') as high_risk_events,
    count(*) filter (where risk_level = 'critical') as critical_events,
    count(distinct user_id) as unique_users,
    jsonb_agg(
      jsonb_build_object(
        'action', action,
        'count', action_count
      ) order by action_count desc
    ) filter (where action_rank <= 10) as top_actions
  from (
    select 
      *,
      count(*) over (partition by action) as action_count,
      row_number() over (partition by action order by timestamp desc) as action_rank
    from audit_logs
    where company_id = p_company_id
      and timestamp >= p_start_date
      and timestamp <= p_end_date
  ) ranked_logs;
end;
$$ language plpgsql security definer;

-- Create function to detect suspicious activity
create or replace function detect_suspicious_activity(
  p_company_id uuid,
  p_hours_back integer default 24
)
returns table (
  alert_type text,
  description text,
  event_count bigint,
  risk_score integer
) as $$
begin
  return query
  -- Multiple failed login attempts
  select 
    'multiple_failed_logins' as alert_type,
    'Multiple failed OAuth attempts detected' as description,
    count(*) as event_count,
    case 
      when count(*) > 10 then 90
      when count(*) > 5 then 70
      else 50
    end as risk_score
  from audit_logs
  where company_id = p_company_id
    and timestamp >= now() - (p_hours_back || ' hours')::interval
    and resource_type = 'oauth_flow'
    and success = false
  having count(*) >= 3
  
  union all
  
  -- Unusual data export activity
  select 
    'unusual_data_export' as alert_type,
    'High volume data export detected' as description,
    count(*) as event_count,
    case 
      when count(*) > 20 then 95
      when count(*) > 10 then 80
      else 60
    end as risk_score
  from audit_logs
  where company_id = p_company_id
    and timestamp >= now() - (p_hours_back || ' hours')::interval
    and action like '%export%'
  having count(*) >= 5
  
  union all
  
  -- Multiple high-risk operations from same IP
  select 
    'high_risk_from_single_ip' as alert_type,
    'Multiple high-risk operations from single IP' as description,
    count(*) as event_count,
    85 as risk_score
  from audit_logs
  where company_id = p_company_id
    and timestamp >= now() - (p_hours_back || ' hours')::interval
    and risk_level in ('high', 'critical')
    and ip_address is not null
  group by ip_address
  having count(*) >= 10;
end;
$$ language plpgsql security definer;

-- Create view for security dashboard
create or replace view security_dashboard as
select 
  al.company_id,
  date_trunc('day', al.timestamp) as log_date,
  al.resource_type,
  al.risk_level,
  count(*) as event_count,
  count(*) filter (where success = false) as failed_count,
  count(distinct al.user_id) as unique_users,
  count(distinct al.ip_address) as unique_ips
from audit_logs al
where al.timestamp >= now() - interval '30 days'
group by 
  al.company_id,
  date_trunc('day', al.timestamp),
  al.resource_type,
  al.risk_level;

-- Grant permissions
grant usage on schema public to authenticated;
grant select on audit_logs to authenticated;
grant select on security_dashboard to authenticated;
grant execute on function get_audit_summary(uuid, timestamp with time zone, timestamp with time zone) to authenticated;
grant execute on function detect_suspicious_activity(uuid, integer) to authenticated;

-- Add comments for documentation
comment on table audit_logs is 'Security audit trail for all sensitive operations';
comment on function get_audit_summary is 'Get audit summary statistics for a company';
comment on function detect_suspicious_activity is 'Detect suspicious security patterns';
comment on view security_dashboard is 'Security metrics dashboard view';

-- Create trigger to prevent audit log modifications
create or replace function prevent_audit_log_changes()
returns trigger as $$
begin
  raise exception 'Audit logs are immutable and cannot be modified';
end;
$$ language plpgsql;

create trigger prevent_audit_log_updates
  before update on audit_logs
  for each row execute function prevent_audit_log_changes();

create trigger prevent_audit_log_deletes
  before delete on audit_logs
  for each row execute function prevent_audit_log_changes();

-- Schedule cleanup job (would need to be set up in production)
-- This is just the function definition - actual scheduling would be done via cron or similar
comment on function cleanup_old_audit_logs is 'Run this function periodically to clean up old audit logs according to retention policy';
