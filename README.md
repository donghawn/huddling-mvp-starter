# LIFE ARCHIVE

같은 나이, 다른 이야기. 만 20~39세 중 한 나이를 고르면 그 나이에 유명인들이 겪었던 일을 읽고 마음에 남는 이야기를 티켓으로 간직할 수 있는 모바일 웹 프로젝트입니다.

현재 기획과 개발용 데이터 준비를 마쳤습니다. 앱은 시작 화면만 있고 Supabase와 GA4는 아직 연결하지 않았습니다.

- [시장조사](docs/01_market.md) · [인터뷰 요약](docs/02_interview.md) · [도메인 스토리](docs/03_domain-story.md) · [PRD](docs/04_prd.md)
- [구현 결정 9개](docs/decisions.md) · [개발 작업 8개](docs/slices.md) · [2주차 제출본](week2-docs.zip)
- [개발 데이터 100건](data/README.md) · [디자인 레퍼런스](LIFE-ARCHIVE.html) 파일은 내려받아 브라우저에서 열 수 있습니다.

개발 데이터는 출처 검토가 끝난 사례만 서비스에 공개합니다.

## 로컬 실행

```sh
npm ci
npm run dev
```

데이터 일관성은 `python3 data/check.py`로 확인합니다.
