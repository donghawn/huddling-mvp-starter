-- S10: 하루 10번 제한을 위해 "이 브라우저 번호가 오늘 검사한 횟수"를 세는 함수
--
-- check_events는 누구도 읽을 수 없게 막혀 있다. (추가만 가능)
-- 그래서 표를 읽는 권한을 여는 대신, "번호 하나의 오늘 횟수"라는 숫자 하나만
-- 돌려주는 함수를 둔다. 이 함수로는 다른 줄의 내용이나 다른 번호 목록을 볼 수 없다.
-- 브라우저 번호는 추측할 수 없는 무작위 번호라서, 남의 횟수를 알려면 그 번호를 알아야 한다.
--
-- '오늘'은 한국 시간(Asia/Seoul) 자정부터다.

create function public.count_reviews_today(p_visitor_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.check_events
  where visitor_id = p_visitor_id
    and event = 'flagged'
    and created_at >= (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul');
$$;

comment on function public.count_reviews_today(uuid) is
  '브라우저 번호 하나가 오늘(한국 시간) 검사한 횟수. 숫자 하나만 돌려준다.';

revoke all on function public.count_reviews_today(uuid) from public;
grant execute on function public.count_reviews_today(uuid) to anon, authenticated;

-- 번호와 시각으로 빨리 세기 위한 색인
create index check_events_visitor_created_idx
  on public.check_events (visitor_id, created_at);
