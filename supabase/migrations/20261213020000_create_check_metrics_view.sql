-- S11. 지표를 한눈에 보는 뷰 (check_events 표를 요약한다)
-- 숫자만 보여 준다. 문서 내용은 원래 표에도 없고, 여기에도 없다.
-- 언제나 딱 한 줄이 나온다. 기록이 하나도 없으면 개수는 0, 비율과 시간은 비어 있다(null).

create view public.check_metrics
with (security_invoker = true)
as
with
-- 문서마다 처음 올린 시각
uploaded as (
  select check_id, min(created_at) as first_uploaded_at
  from public.check_events
  where event = 'uploaded'
  group by check_id
),
-- 문서마다 마지막으로 '확인 완료'한 시각
-- (되돌렸다가 다시 완료하면 기록이 여러 줄이라서 마지막 것만 쓴다.)
completed as (
  select check_id, max(created_at) as last_completed_at
  from public.check_events
  where event = 'completed'
  group by check_id
),
-- 올림과 확인 완료가 둘 다 있는 문서만. 걸린 시간을 초로 구한다.
finished as (
  select
    u.check_id,
    extract(epoch from (c.last_completed_at - u.first_uploaded_at))::double precision
      as seconds_to_complete
  from uploaded u
  join completed c on c.check_id = u.check_id
)
select
  -- 올린 문서 수
  (select count(*) from uploaded) as uploaded_checks,
  -- 올린 문서 중 확인 완료까지 간 문서 수
  (select count(*) from finished) as completed_checks,
  -- 확인 완료 비율 (완료한 문서 ÷ 올린 문서). 올린 문서가 없으면 비어 있다.
  round(
    (select count(*) from finished)::numeric
      / nullif((select count(*) from uploaded), 0),
    2
  ) as completed_ratio,
  -- 올린 뒤 확인 완료까지 걸린 시간의 가운데 값(초). 완료한 문서가 없으면 비어 있다.
  (
    select percentile_cont(0.5) within group (order by seconds_to_complete)
    from finished
  ) as median_seconds_to_complete,
  -- 확인 완료를 한 번이라도 한 방문자 수
  (
    select count(distinct visitor_id)
    from public.check_events
    where event = 'completed'
  ) as visitors_completed;

comment on view public.check_metrics is
  '지표 요약 한 줄. 문서 내용 없이 숫자만 담는다. 만든 사람이 Supabase 대시보드에서만 본다.';

-- 권한: 방문자는 이 뷰를 볼 수 없다. 만든 사람이 Supabase 대시보드에서만 본다.
revoke all on public.check_metrics from anon, authenticated;
