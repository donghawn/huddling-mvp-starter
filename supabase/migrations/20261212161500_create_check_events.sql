-- S1. 지표 기록용 표 (decisions.md D12, D15)
-- 문서 내용은 담지 않는다. 번호와 숫자만 기록한다.

create table public.check_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- 브라우저마다 만든 이름 없는 번호
  visitor_id uuid not null,
  -- 문서 한 건의 번호
  check_id uuid not null,
  -- 일어난 일: 올림 / 표시됨 / 확인 완료
  event text not null check (event in ('uploaded', 'flagged', 'completed')),
  sentence_count integer check (sentence_count >= 0),
  flagged_count integer check (flagged_count >= 0),
  replaced_count integer check (replaced_count >= 0),
  edited_count integer check (edited_count >= 0),
  kept_count integer check (kept_count >= 0)
);

comment on table public.check_events is
  '지표 기록. 문서 내용 없이 번호와 숫자만 담는다.';

-- 권한: 누구나 "추가"만 할 수 있다. 읽기·고치기·지우기는 아무도 못 한다.
-- 기록은 만든 사람이 Supabase 대시보드에서만 본다.
alter table public.check_events enable row level security;

revoke all on table public.check_events from anon, authenticated;
grant insert on table public.check_events to anon, authenticated;

create policy "누구나 기록을 추가만 할 수 있다"
  on public.check_events
  for insert
  to anon, authenticated
  with check (true);
