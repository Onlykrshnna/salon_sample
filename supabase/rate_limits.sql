-- Run this SQL in Supabase Dashboard -> SQL Editor
-- Creates a Supabase-backed atomic rate limiter with RLS enabled and service_role-only grants.

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null default 1,
  reset_at timestamptz not null
);

-- Enable Row Level Security with no policies for anon/authenticated
-- (only service_role / server secret key can access this table)
alter table public.rate_limits enable row level security;

revoke all on table public.rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.rate_limits to service_role;

-- Index to keep occasional expired-row cleanup fast
create index if not exists idx_rate_limits_reset_at on public.rate_limits (reset_at);

-- Atomic rate limit check function
create or replace function public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_reset timestamptz := v_now + make_interval(secs => p_window_seconds);
  v_row public.rate_limits%rowtype;
begin
  -- Opportunistic cleanup of expired buckets (~1% of calls)
  if random() < 0.01 then
    delete from public.rate_limits where reset_at <= v_now;
  end if;

  insert into public.rate_limits (key, count, reset_at)
  values (p_key, 1, v_reset)
  on conflict (key) do update
    set
      count = case
        when public.rate_limits.reset_at <= v_now then 1
        else public.rate_limits.count + 1
      end,
      reset_at = case
        when public.rate_limits.reset_at <= v_now then v_reset
        else public.rate_limits.reset_at
      end
  returning * into v_row;

  if v_row.count > p_limit then
    return query select
      false,
      0,
      greatest(1, ceil(extract(epoch from (v_row.reset_at - v_now)))::integer);
  else
    return query select
      true,
      greatest(0, p_limit - v_row.count),
      0;
  end if;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
