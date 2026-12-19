# LIFE ARCHIVE · 웹 화면

![웹 메인 화면](../design/web.png)

모든 화면에서 최대 460px의 한 열로 표시한다. 첫 화면에는 세 장의 추천 카드와 나이 선택을 배치했다. 나이를 선택하면 곧바로 한 편을 열고 같은 나이의 다른 이야기를 이어 읽을 수 있다. 전체 목록은 보관함에서 연다.

타이틀, 나이 입력 숫자, 영문 이름, 소개 아이콘에는 Pixelify Sans Regular를 쓴다. 한글은 시스템 글꼴을 사용한다. [폰트 라이선스](../public/fonts/pixelify-sans/OFL.txt)

[이전 데스크톱](../design/previous/web.png) · [이전 모바일](../design/previous/mobile.png)

로컬 인물 보관함에서 이름과 8개 분야로 100명을 탐색할 수 있다. 파일에는 분야와 이름, 이야기의 연도와 당시 나이를 표시한다. 초상은 이야기 당시 모습과 다를 수 있다.

[보관함](../design/collection.png) · [전체 인물 파일](../design/all.png) · [초상 출처](../design/credits.txt)

[모바일](../design/mobile.png) · [상세 화면](../design/reading.png)

## 이전 탐색 과정

# LIFE ARCHIVE · 3주차 디자인 비교

첫 방문자가 만 나이를 선택해 유명인 이야기를 찾을 수 있는지 확인한다. 2주차 D7의 티켓 모티프는 폐기했다. 저장용 세로 PNG는 선택한 시안의 색과 서체를 이용해 인물명, 당시 나이, 사건 한 줄과 연도, 출처를 담는 카드로 제안한다.

![세 시안 비교](../design/comparison.png)

## 후속 시안 · Pixel Gallery

[직접 사용하기](../design/pixel-gallery.html) · [모바일 화면](../design/pixel-gallery.png)

B의 대표 인물, 나이 선택, 세 개의 컬러 카드를 유지했다. A의 픽셀 하늘과 이탤릭 제호를 상단에 적용하고 원자, 클래퍼보드, 음표를 픽셀로 그렸다. 390px 기준으로 나이 숫자는 Times New Roman 이탤릭 82px, 이야기 보기 버튼은 높이 55px다. 강조색은 #0679DB, 버튼색은 #0E192E다.

## 초기 시안별 무드와 규칙

374px 기준으로 설명한다. 30은 비교용 입력 예시이며 초기 입력은 빈칸이다. [Andreas](https://www.lapa.ninja/post/andreas/)와 [Brooklyn Museum](https://www.brooklynmuseum.org/)을 참고했다.

| 시안 | 인상과 구성 | 색 | 서체와 크기 |
|---|---|---|---|
| A 픽셀 풍경 | 하늘과 계단 사이에 나이 선택을 배치한다. | 흰색, 하늘색 #14A7FF, 파랑 #0677DC | Georgia 이탤릭 제호 56px, Times 숫자 112px |
| B 인물 전시 | 인물 한 명을 먼저 소개하고 원색 카드로 다른 이야기를 연다. | 흰색, 검정 #141414, 주황 #FF6B20, 파랑 #1671FF, 노랑 #FFE334 | Arial 제호 29px, 고딕 질문 25px, 숫자 64px |
| C 아트 저널 | 문장 속에 작품을 넣고 나이 입력과 추천 글을 위아래로 구분한다. | 미색 #F9F9F5, 코발트 #164EEA | 고딕 질문 34px, Georgia 이탤릭 숫자 79px |

후속 시안에서는 첫 방문자가 대표 인물을 먼저 읽을 수 있다는 점과 직접 나이를 선택할 수 있다는 점을 모두 발견하는지 확인한다.

## 조작과 문구

- 버튼은 높이 52px, 글자 16px. 숫자를 눌러 직접 입력하거나 휠, 위아래 스와이프, 양옆 버튼으로 조절한다.
- [입력 오류](../design/error.png)에는 “만 20세부터 39세까지 숫자로 입력해 주세요”를 표시하고 입력란에 초점을 둔다.
- [빈 목록](../design/empty.png)에는 “아직 이 나이의 이야기를 준비하고 있어요.”와 ‘다른 나이 고르기’를 제공한다. HTML 주소 뒤에 ?state=empty를 붙이고 나이를 제출하면 재현된다.
- 기획 시안은 개발용 사례로 동작한다. 공개 서비스에는 승인된 사례만 보여준다.

## 그림 출처

메트로폴리탄 미술관의 공개 도메인 작품을 사용했다. 반 고흐가 미술가가 되기로 한 1880년과 작품 제작 연도는 다르다.

- [밀짚모자를 쓴 자화상, 1887](https://www.metmuseum.org/art/collection/search/436532)
- [장미, 1890](https://www.metmuseum.org/art/collection/search/436534)
- [사이프러스가 있는 밀밭, 1889](https://www.metmuseum.org/art/collection/search/436535)
