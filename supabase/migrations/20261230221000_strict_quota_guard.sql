-- Strict app-level budgets for Supabase-backed Myteck Football storage.
-- These caps are deliberately conservative and are not a substitute for
-- monitoring the provider's actual billing metrics.

create or replace function public.reserve_football_usage(p_operation text, p_units bigint default 1)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, football_private
as $$
declare
  v_period timestamptz;
  v_limit bigint;
  v_units bigint;
  v_scope constant text := 'myteck-football-intelligence';
begin
  if p_operation not in ('read', 'write') or p_units < 1 or p_units > 100 then
    return false;
  end if;
  begin
    for v_period, v_limit in
      select x.period_start, x.cap
      from (values
        (date_trunc('day', now() at time zone 'utc') at time zone 'utc',
          case when p_operation = 'read' then 100::bigint else 20::bigint end),
        (date_trunc('month', now() at time zone 'utc') at time zone 'utc',
          case when p_operation = 'read' then 2000::bigint else 500::bigint end),
        (date_trunc('year', now() at time zone 'utc') at time zone 'utc',
          case when p_operation = 'read' then 20000::bigint else 5000::bigint end)
      ) as x(period_start, cap)
    loop
      insert into football_private.usage_counters
        (scope_key, period_start, operation, units, hard_limit, updated_at)
      values (v_scope, v_period, p_operation, p_units, v_limit, now())
      on conflict (scope_key, period_start, operation)
      do update set
        units = football_private.usage_counters.units + excluded.units,
        updated_at = now()
      where football_private.usage_counters.units + excluded.units
        <= football_private.usage_counters.hard_limit
      returning units into v_units;
      if not found then
        raise exception using errcode = 'P0001', message = 'FREE_TIER_BUDGET_REACHED';
      end if;
    end loop;
  exception when sqlstate 'P0001' then
    return false;
  end;
  return true;
end;
$$;

create or replace function public.football_usage_status()
returns table (
  operation text,
  day_units bigint,
  day_limit bigint,
  month_units bigint,
  month_limit bigint,
  year_units bigint,
  year_limit bigint
)
language sql
security definer
set search_path = pg_catalog, public, football_private
as $$
  select op.operation,
    coalesce(d.units,0), coalesce(d.hard_limit, case when op.operation='read' then 100 else 20 end),
    coalesce(m.units,0), coalesce(m.hard_limit, case when op.operation='read' then 2000 else 500 end),
    coalesce(y.units,0), coalesce(y.hard_limit, case when op.operation='read' then 20000 else 5000 end)
  from (values ('read'::text), ('write'::text)) op(operation)
  left join football_private.usage_counters d
    on d.scope_key='myteck-football-intelligence'
   and d.period_start=(date_trunc('day', now() at time zone 'utc') at time zone 'utc')
   and d.operation=op.operation
  left join football_private.usage_counters m
    on m.scope_key='myteck-football-intelligence'
   and m.period_start=(date_trunc('month', now() at time zone 'utc') at time zone 'utc')
   and m.operation=op.operation
  left join football_private.usage_counters y
    on y.scope_key='myteck-football-intelligence'
   and y.period_start=(date_trunc('year', now() at time zone 'utc') at time zone 'utc')
   and y.operation=op.operation
  order by op.operation;
$$;

alter table football_private.cache_snapshots
  drop constraint if exists cache_snapshots_payload_size;
alter table football_private.cache_snapshots
  add constraint cache_snapshots_payload_size
  check (octet_length(payload::text) <= 1048576);

revoke all on function public.reserve_football_usage(text, bigint) from public, anon, authenticated;
grant execute on function public.reserve_football_usage(text, bigint) to service_role;
revoke all on function public.football_usage_status() from public, anon, authenticated;
grant execute on function public.football_usage_status() to service_role;
