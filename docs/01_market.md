# 01. 시장조사 — AI가 쓴 문서, 어디까지 믿을 수 있나

- 조사일: 2026-12-05 · 상태: 초안
- 방법: 웹 검색과 실제 글 열람 (Reddit 글 9개, Google Gemini 커뮤니티 글 2개, 블로그 2개)
- 확인 범위: 아래 링크와 날짜는 브라우저 조사 도구(Aside)가 글을 직접 열어 확인한 것이다. 내가 링크를 하나씩 다시 열어 보지는 않았으니, 제출 전에 두세 개는 직접 눌러 확인하는 것이 좋다.

**내가 풀 문제:** AI가 만들어 준 문서를 어디까지 믿어야 하는지 알 수 없어서, 다시 확인해야 하는 상황이 생긴다.
(대상: AI로 문서를 작성하는 디자이너·기획자 / 순간: 업무를 결정하고 보고할 때)

---

## 지금 사람들은 이렇게 풀고 있다

| 유형 | 서비스·방법 | 누가 쓰나 | 잘하는 것 | 불만 | 출처·날짜 |
|---|---|---|---|---|---|
| 직접 경쟁 | Gemini '답변 재확인' 기능 | 답을 그대로 쓰기 전에 확인하고 싶은 Gemini 사용자 | 답변 문장마다 Google 검색과 대조해 비슷한 내용이 있으면 초록, 못 찾으면 주황으로 표시. 무료 | "it never works... It is important because Gemini can have hallucinations every so often." (아예 작동하지 않음) | [Google Gemini 커뮤니티](https://support.google.com/gemini/thread/310761331/double-check-function-with-the-google-sign-not-working-on-gemini?hl=en) · 2024-12-01 |
| 직접 경쟁 | 〃 | 〃 | 〃 | "It does seem to be just gone for me" / "Most useless feature ever" (버튼이 사라졌고, 쓸모없다는 반응) | [Reddit r/Bard](https://www.reddit.com/r/Bard/comments/1o4vws5/question_doublecheck_feature_gone_or_just_paid/) · 2025-10-12 |
| 직접 경쟁 | 〃 | 〃 | 〃 | "this retroactive double-checking is misleading" (답을 만든 근거가 아니라 나중에 검색해서 맞춰 보는 방식이라 세부 내용은 확인하지 못함) | [서비스 분석 블로그](https://featureorfuture.substack.com/p/future-or-friction-google-geminis) · 2024-08-19 (검색 결과에 나온 날짜) |
| 직접 경쟁 | Originality.ai 팩트·환각 체커 | 작가, 에디터, 마케터, 교사·학생, 기업 콘텐츠팀 | 문장마다 사실일 가능성을 판정하고 이유와 출처 링크를 보여 줌 | 이 기능에 대한 실제 사용자 불만 글은 찾지 못했다. | [공식 페이지](https://originality.ai/fact-hallucination-checker) · 날짜 표기 없음 |
| 간접 경쟁 | Perplexity | 금융·법무·업무 리서치를 하는 사람 | 답변 문장 옆에 출처 링크를 붙여 줌 | "I used this data for my professional work... I opened the source, there was no mention of this data there." (업무에 쓴 숫자가 출처에 없었음) | [Reddit r/perplexity_ai](https://www.reddit.com/r/perplexity_ai/comments/1j02znl/perplexity_keeps_on_making_up_facts/) · 2025-02-28 |
| 간접 경쟁 | 〃 | 〃 | 〃 | "The whole reason I use perplexity over others is for the references, but it seems they are of no extra benefit when the info is not on there." (출처를 보려고 쓰는데 그 내용이 출처에 없음) | [Reddit r/perplexity_ai](https://www.reddit.com/r/perplexity_ai/comments/1j2fw6t/anyone_else_getting_a_lot_of_numbers_and/) · 2025-03-03 |
| 간접 경쟁 | 〃 | 〃 | 〃 | "the citations sometimes keep pointing to the original source set even when the new claims go beyond what those pages actually say" (이어서 물으면 출처 표시만 남고 내용은 출처를 벗어남) | [Reddit r/perplexity_ai](https://www.reddit.com/r/perplexity_ai/comments/1x9shfo/perplexitys_first_answer_is_often_well_sourced/) · 2026-10-19 |
| 간접 경쟁 | NotebookLM | 계약서, 논문, 사내 자료를 올려 놓고 요약하거나 질문하는 직장인·학생 | 내가 올린 자료를 근거로 답하고, 원문 위치로 가는 인용 번호를 붙임 | "it straight up made up a clause... It absolutely would not change its position." (계약서에 없는 조항을 지어내고 끝까지 우김) | [Reddit r/notebooklm](https://www.reddit.com/r/notebooklm/comments/1n7yq79/first_legit_hallucination/) · 2025-09-04 |
| 간접 경쟁 | 〃 | 〃 | 〃 | 인용문을 PDF에서 찾아도 없었고, 물어보니 "It admitted to using outside sources." (올린 자료만 쓴다는 설명과 달리 외부 정보를 섞음) | [Reddit r/notebooklm](https://www.reddit.com/r/notebooklm/comments/1sycj28/notebooklm_answered_a_question_based_on_outside/) · 2026-04-28 |
| 현상 유지 | 사람이 원문과 직접 대조 | 콘텐츠 에디터, AI로 글을 쓰는 블로거·직장인 | 가장 확실하고 추가 비용이 없음 | "having my editors manually google every single stat and link... defeats the whole point of using ai in the first place." (모든 숫자와 링크를 손으로 확인하느라 AI를 쓰는 의미가 없어짐) | [Reddit r/SEO](https://www.reddit.com/r/SEO/comments/1ujoay0/fact_checking_ai_content_is_taking_longer_than/) · 2026-06-30 |
| 현상 유지 | 〃 | 〃 | 〃 | "이게 다 귀찮지 않냐고 물으실 수 있습니다. 귀찮습니다." / "링크가 열리는지만 보고 넘어가면 안 됩니다." | [네이버 블로그](https://m.blog.naver.com/strpia/224437550139) · 2026-10-11 |
| 현상 유지 | AI에게 출처·사실을 다시 확인해 달라고 요청 | 챗GPT, Gemini, Perplexity 일반 사용자 | 바로 할 수 있고, 다시 물으면 틀린 부분을 인정하기도 함 | "if I have To do my own research anyway what's the point of using it to start." (어차피 내가 다시 찾아봐야 하면 왜 쓰나) | [Google Gemini 커뮤니티](https://support.google.com/gemini/thread/465332841/google-ai-refuses-to-double-check-info-before-presenting-and-hallucinates-too-much?hl=en) · 2026-09-06 |
| 현상 유지 | 〃 | 〃 | 〃 | "It's frustrating that I constantly need to say 'check again' to finally get a reliable response." (매번 '다시 확인해'라고 해야 함) | [Reddit r/GeminiAI](https://www.reddit.com/r/GeminiAI/comments/1nkzeqe/what_is_your_experience_with_google_geminis/) · 2025-09-19 |
| 현상 유지 | 〃 | 〃 | 〃 | "When I ask the other AI, to cross check specific facts... they also hallucinate, non existing URLs." (검증을 맡긴 다른 AI도 없는 링크를 만듦) | [Reddit r/SEO](https://www.reddit.com/r/SEO/comments/1ujoay0/fact_checking_ai_content_is_taking_longer_than/) · 2026-06-30 |

## 문장을 다듬어 주는 쪽 (추가 조사)

어색한 문장을 다듬고 추상적인 문장을 구체적으로 고치는 기능을 넣기로 해서 추가로 조사했다.

- 확인 범위: 조사 도우미가 페이지를 읽어 주는 도구로 글을 열어 인용문이 있는지 확인했다. 내가 링크를 직접 다시 열어 보지는 않았다. "누가 쓰나" 칸은 출처에 적힌 내용이 아니라 요약이다.

| 유형 | 서비스·방법 | 누가 쓰나 | 잘하는 것 | 불만 | 출처·날짜 |
|---|---|---|---|---|---|
| 직접 경쟁 | Grammarly 문장 다시 쓰기 | 영어 메일·보고서·논문을 쓰는 사람 | 복잡한 문장을 읽기 쉽게 다시 써 주고, 말투를 골라 바꿀 수 있다 ([공식 페이지](https://www.grammarly.com/sentence-rewriter)) | "it will completly rewrite and mess up your whole paper" (글 전체를 통째로 다시 써서 엉망으로 만든다). 영어 글에 대한 불만이다. | [Trustpilot](https://www.trustpilot.com/review/grammarly.com) · 2026-10-29 |
| 직접 경쟁 | 한국어 맞춤법 검사기 (글쓴이가 쓴 것은 브런치 내장 검사기) | 한국어 글을 내기 전에 오탈자를 확인하는 사람 | 공식 페이지를 열지 못해 확인하지 못했다 | "이 녀석은 법은 아는데 느낌을 아직 모르지요." / "맞춤법 검사기가 가르쳐준 데로 다 고치진 않습니다." (규칙은 알지만 말맛은 몰라서, 시키는 대로 다 고칠 수는 없다). 네이버·부산대 검사기를 지목한 불만 글은 찾지 못했다. | [브런치](https://brunch.co.kr/@skynoble/397) · 2022-09-28 |
| 직접 경쟁 | DeepL Write | 번역기 DeepL을 쓰면서 글도 다듬으려는 사람 | 맞춤법·문법 교정, 문체와 어조 조정 ([공식 페이지](https://www.deepl.com/ko/write)). 한국어 문장 교정을 지원하는지는 확인하지 못했다. | 실제 사용자 불만 글은 찾지 못했다. | 없음 |
| 간접 경쟁 | ChatGPT에 "문장 다듬어 줘"라고 시키기 | 글을 직접 쓰고 AI에 손봐 달라고 맡기는 사람 | 명확성, 흐름, 어조, 길이를 고쳐 준다 ([OpenAI 아카데미](https://openai.com/ko-KR/academy/writing/)) | "나는 ChatGPT에게 글을 맡기면서, 오히려 내 문체를 잃어버리고 있었다." / "문장은 매끄러웠지만 흐름이 어딘가 어긋나 있었고," 같은 글을 다음 날 다시 맡기자 전혀 다른 결과가 나왔다는 내용도 있다. | [브런치](https://brunch.co.kr/@paperos/155) · 2026-04-15 |
| 현상 유지 | 직접 다시 읽고 고쳐 쓰기 | 도구 없이 혼자 고쳐 쓰는 사람 | 해당 없음 | "내가 어떤 글을 쓰려고 했는지 알고 있는 채로 글을 다시 읽는 탓인지 그런 부분들이 잘 보이지 않는다." (내가 쓴 글이라 어색한 곳이 눈에 안 들어온다). 회사 문서가 아니라 개인 글에 대한 말이다. | [브런치](https://brunch.co.kr/@chaesochae/12) · 2026-08-24 |

**찾지 못한 것**

- QuillBot, Wordtune은 리뷰 페이지를 열지 못해 표에 넣지 않았다.
- "다듬으면서 없는 내용을 덧붙인다", "원래 자료와 상관없이 고친다"는 한국어 불만 글은 찾지 못했다. 이 불편은 본인 경험에만 근거가 있다.

---

## 조사에서 보이는 것

1. **출처 링크가 붙어 있어도 믿을 수 없다.** Perplexity와 NotebookLM 사용자는 링크를 직접 열어 보고서야 그 내용이 원문에 없다는 것을 안다.
2. **검증 기능은 있어도 쓰기 어렵다.** Gemini 재확인 기능은 버튼이 안 보이거나 작동하지 않는다는 불만이 중심이고, 내 자료가 아니라 웹 검색과 맞춰 본다.
3. **결국 사람이 원문을 열어 대조한다.** 이 비용이 커서 "AI를 쓰는 의미가 없다"는 말까지 나온다. 내 경험(회의록과 하나씩 대조, 문서 하나에 30분)과 같다.
4. **문장을 다듬어 주는 도구는 원래 자료를 보지 않는다.** 조사한 도구들은 글만 보고 고친다. 불만은 "통째로 바꿔 버린다", "내 글 같지 않게 된다", "시키는 대로 다 고칠 수 없다"였다. 그래서 내 서비스는 고친 문장을 제안만 하고, 제안에는 바탕 자료에 있는 내용만 쓴다.

## 인터뷰에서 확인할 가설

- **가설:** AI가 쓴 문서의 문장마다 내가 준 자료(회의록, 발표자료, 리서치 자료 등)의 어느 부분이 근거인지 보여 주고, 근거를 못 찾은 문장만 따로 표시해 주면 확인 시간이 줄어든다.
