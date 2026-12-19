# LIFE HISTORY

첫 방문에는 반응형 랜딩페이지가 열립니다. 앱은 PC에서도 최대 420px 너비로 표시됩니다. 선택한 나이의 이야기가 없으면 두 살 차이까지 가까운 순서로 보여줍니다. 인물 도감에서 인물과 저장한 문장을 따로 검색할 수 있습니다. 문장은 계정별로 현재 브라우저의 로컬 저장소에 보관되며 기기 간 동기화되지 않습니다.

[다크 아카이브 시안](design/week3/dark-archive/home-tabs.png) · [디자인 규칙](docs/design.md)

## 로그인 설정

- 공개 이야기 API는 게스트도 이용할 수 있습니다. 게스트 문장은 같은 브라우저의 로그인 계정별 기록과 별도로 저장됩니다. 로컬 환경에 NEXT_PUBLIC_SUPABASE_URL 및 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY를 지정합니다.
- Supabase Auth에서 [Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)과 [카카오](https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao)를 활성화합니다. 각 서비스에 Supabase의 콜백 주소를 등록합니다. OAuth 비밀키는 Supabase의 제공자 설정에만 입력합니다.
- Supabase의 [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)에 웹의 정확한 루트 주소와 개발용 http://localhost:3000/ 을 등록합니다.
- 로그인 없이 4편을 확인할 때는 scripts/week3-preview.mjs로 별도 디렉터리를 만듭니다. 일반 배포에서는 NEXT_PUBLIC_WEEK3_DEMO를 설정하지 않습니다.

개발 서버에서는 100명의 본문 세 단락, 후속 이야기, 질문, 출처를 제공합니다. [전체 원고 JSON](docs/life-archive-100.json)은 검토용 사본입니다. 추천 4편의 원본은 `app/featured.ts`, 나머지 96편의 제목과 질문은 `app/notes.json`, 본문과 후속 이야기 및 출처는 `data/long-stories.json`에 있습니다. 상세 조회에서 인물 ID와 이름, 나이, 연도가 일치하면 해당 원고를 표시합니다. 일부 원고의 출처는 영문 위키백과 인물 연보뿐이므로 공개 전 원자료 대조가 필요합니다.

운영 빌드는 기본으로 100명을 제공합니다. LIFE_ARCHIVE_SUPABASE_URL과 LIFE_ARCHIVE_PUBLISHABLE_KEY가 설정되면 stories 테이블의 공개 행을 사용합니다. `node scripts/week3-preview.mjs --production`으로 로컬 환경 변수와 작업 파일을 제외한 운영용 디렉터리를 생성할 수 있습니다. 옵션이 없으면 추천 4편만 포함한 체험판을 생성합니다.

- [시장조사](docs/01_market.md) · [인터뷰 요약](docs/02_interview.md) · [도메인 스토리](docs/03_domain-story.md) · [PRD](docs/04_prd.md)
- [구현 결정 9개](docs/decisions.md) · [개발 작업 8개](docs/slices.md) · [2주차 제출본](week2-docs.zip)
- [개발 데이터 100건](data/README.md) · [디자인 레퍼런스](LIFE-ARCHIVE.html) 파일은 내려받아 브라우저에서 열 수 있습니다.

추천 4편 이외에 공개된 96편은 원자료 대조가 남아 있습니다.

## 로컬 실행

```sh
npm ci
npm run dev
```

데이터 일관성은 `python3 data/check.py`로 확인합니다.
