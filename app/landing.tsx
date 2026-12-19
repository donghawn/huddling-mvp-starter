import { useEffect, useRef, useState } from "react";
import { StarSky } from "./star-sky";
import { brandName } from "./archive";
import { Guide } from "./guide";
import { featured, Photo, accent, Icon } from "./cards";
import { Credit, photoIds, profile } from "./portrait";
import "./landing.css";

function PhotoCredits() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const normalize = (value: string) => value.replace(/\s/g, "").toLowerCase();
  const ids = open
    ? photoIds.filter((id) =>
        normalize(profile(id).photo.name).includes(normalize(query)),
      )
    : [];
  return (
    <>
      <button
        className="credit-trigger"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        사진 출처
      </button>
      <dialog
        ref={dialog}
        className="credit-modal"
        aria-labelledby="credit-heading"
        onClose={() => {
          setOpen(false);
          setQuery("");
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="credit-panel">
          <div className="credit-bar">
            <h2 id="credit-heading">사진 출처</h2>
            <button
              aria-label="사진 출처 닫기"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <input
            type="search"
            placeholder="인물 이름 검색"
            aria-label="사진 출처에서 인물 이름 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span role="status">
            {query ? "검색 결과" : "전체"} {ids.length}명
          </span>
          <div className="credit-list" key={query}>
            {ids.length === 0 && <p>이름을 다시 확인해 주세요.</p>}
            {ids.map((id) => (
              <Credit id={id} key={id} />
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}

function FeaturedStories() {
  return (
    <section className="chapter stories">
      <span className="chapter-label">Featured Stories</span>
      <h2>마음이 가는 이야기</h2>
      <div className="covers">
        {featured.map((e) => (
          <a key={e.id} style={accent(e.id)} href={"/stories/" + e.id}>
            <Photo id={e.id} mode="print" />
            <strong>{e.name}</strong>
            <p>{e.title}</p>
            <span>
              {e.age}
              <small>세</small>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

const questions = [
  [
    "로그인 없이도 볼 수 있나요?",
    `네. ‘로그인 없이 이용하기’를 선택하면 ${photoIds.length}명의 이야기를 모두 읽고 문장도 담을 수 있어요.`,
  ],
  [
    "내 나이가 20~39세 사이가 아니면 어떻게 보나요?",
    "기억에 남는 나이나 앞으로 궁금한 나이를 골라보세요. 인물 도감에서는 나이와 관계없이 이름이나 분야로 찾아볼 수 있어요.",
  ],
  [
    "담아둔 문장은 어디에 저장되나요?",
    "지금 쓰는 브라우저에 저장돼요. 게스트와 각 로그인 계정의 문장은 따로 보관되고, 다른 기기로 동기화되지 않아요. 브라우저의 사이트 데이터를 삭제하면 문장도 지워져요.",
  ],
  [
    "이야기와 문장의 출처는 어디인가요?",
    "인터뷰, 편지, 기사 등 공개 자료를 바탕으로 이야기를 다시 썼어요. ‘오늘의 한 문장’은 이야기 본문에서 고른 문장이에요. 각 이야기 아래 ‘이야기 출처’에서 참고한 자료를 확인할 수 있어요.",
  ],
];

function LandingHeader({ inside }: { inside: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const sync = () => setVisible(window.scrollY > 0);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return (
    <header data-visible={visible} inert={!visible}>
      <span className="brand">{brandName}</span>
      <nav aria-label="주요 메뉴">
        <a className="jump" href="#why">
          Overview
        </a>
        <a className="jump" href="#pixels">
          Design Concept
        </a>
        <a className="jump" href="#guide">
          How It Works
        </a>
        <a className="jump" href="#faq">
          FAQ
        </a>
        <a href="#collection">
          <Icon name="library" />
          인물 도감
        </a>
        {inside ? (
          <a className="start" href="#start">
            시작
          </a>
        ) : (
          <a href="#login">로그인</a>
        )}
      </nav>
    </header>
  );
}

function useSectionReveal() {
  const shelf = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = shelf.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const pending = new Map<Element, Animation>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        pending.get(entry.target)?.play();
      }
    });
    function revealNow(event: FocusEvent) {
      for (const [element, animation] of pending) {
        if (element.contains(event.target as Node)) animation.finish();
      }
    }
    function clear() {
      observer.disconnect();
      for (const animation of pending.values()) animation.cancel();
      pending.clear();
    }
    function setup() {
      clear();
      if (reduced.matches) return;
      function group(selector: string, delay = 0, stagger = 0) {
        root
          .querySelectorAll<HTMLElement>(selector)
          .forEach((element, index) => {
            if (element.getBoundingClientRect().top < window.innerHeight)
              return;
            const animation = element.animate(
              [
                { opacity: 0, translate: "0 22px" },
                { opacity: 1, translate: "0 0" },
              ],
              {
                duration: 560,
                delay: delay + index * stagger,
                easing: "cubic-bezier(.2,.75,.25,1)",
                fill: "backwards",
              },
            );
            animation.pause();
            pending.set(element, animation);
            animation.onfinish = () => pending.delete(element);
            observer.observe(element);
          });
      }
      group(".chapter-label, .ending > svg");
      group(".shelf h2", 60);
      group(".letter, .instructions p, .ending .start", 130);
      group(".phone-stage", 120);
      group(".covers a", 80, 70);
      group(".questions details", 60, 55);
    }
    setup();
    reduced.addEventListener("change", setup);
    root.addEventListener("focusin", revealNow);
    return () => {
      clear();
      reduced.removeEventListener("change", setup);
      root.removeEventListener("focusin", revealNow);
    };
  }, []);
  return shelf;
}

export function Landing({
  enterGuest,
  inside = false,
}: {
  enterGuest: () => void;
  inside?: boolean;
}) {
  const shelf = useSectionReveal();
  return (
    <main className="landing">
      <LandingHeader inside={inside} />
      <section className="night">
        <div className="invitation">
          <h1>{brandName}</h1>
          <div>
            <p>
              내 나이의 그들도 고민이 있었을까요?
              <br />
              {photoIds.length}명의 이야기에서 나와 닮은 순간을 찾아보세요.
            </p>
            <a className="start" href={inside ? "#start" : "#login"}>
              내 나이의 이야기 열기
            </a>
          </div>
        </div>
        <StarSky />
      </section>
      <div className="shelf" ref={shelf}>
        <section className="intro-chapter chapter" id="why">
          <div>
            <span className="chapter-label">Overview</span>
            <h2>
              나, 잘하고 <br />
              있는 걸까?
            </h2>
          </div>
          <div className="letter">
            <p>
              다들 자기 길을 잘 찾아가는 것 같은데, 나만 제자리인 것처럼
              느껴지는 날이 있어요. 지금은 자기 길을 찾은 사람들도 한때는 나처럼
              막막했을까?{" "}
              {brandName}에는 우리가 잘 아는 사람들이 잠시 멈춰 서서 다음 걸음을
              고민하던 시절의 이야기를 모았어요.
            </p>
          </div>
        </section>
        <section className="intro-chapter chapter" id="pixels">
          <div>
            <span className="chapter-label">Design Concept</span>
            <h2>
              왜 픽셀로 <br />
              그렸을까요?
            </h2>
          </div>
          <div className="letter">
            <p>
              픽셀로 그린 초상화를 확대하면 작은 네모들만 보여요. 조금 떨어져서
              보면 그제야 익숙한 얼굴이 보이죠. 일이 잘 풀리지 않는 날엔
              앞으로도 계속 그럴 것만 같아요. 그럴 때 오늘 하루만으로 내 앞날을
              단정하지 않았으면 하는 마음으로 인물들의 얼굴을 픽셀로 그렸어요.
            </p>
          </div>
        </section>
        <Guide />
        <FeaturedStories />
        <section className="chapter questions" id="faq">
          <div>
            <span className="chapter-label">FAQ</span>
            <h2>자주 묻는 질문</h2>
          </div>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="ending">
          <Icon name="bookmark" />
          <h2>내 나이엔 어떤 이야기가 있을까요?</h2>
          {inside ? (
            <a className="start" href="#start">
              내 나이의 이야기 열기
            </a>
          ) : (
            <button onClick={enterGuest} className="start">
              로그인 없이 이용하기
            </button>
          )}
        </section>
        <footer>
          <div className="footer-row">
            <span className="brand">{brandName}</span>
            <div className="footer-actions">
              <PhotoCredits />
              <a
                href="mailto:react3849@naver.com"
                aria-label="이메일 보내기 react3849@naver.com"
                title="react3849@naver.com"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path fillRule="evenodd" d="M1 2h14v12H1zM3 4v8h10V4z" />
                  <path d="M3 4h2v2H3zm2 2h2v2H5zm2 2h2v2H7zm2-2h2v2H9zm2-2h2v2h-2z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/3dean_home/"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram @3dean_home"
                aria-label="Instagram @3dean_home 새 탭에서 열기"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M3 1h10v2h2v10h-2v2H3v-2H1V3h2zM3 3v10h10V3zM6 5h4v1h1v4h-1v1H6v-1H5V6h1zM7 7v2h2V7zM10 4h2v2h-2z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
