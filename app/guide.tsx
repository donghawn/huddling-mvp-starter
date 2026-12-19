import { useEffect, useRef, useState } from "react";
import { brandName } from "./archive";
import { Icon, Photo, accent, featured } from "./cards";
import "./guide.css";

const jobs = featured.find((entry) => entry.id === "age-30-01")!;
const secondStory = featured.find((entry) => entry.id === "age-30-02")!;
const sentence =
  "회사를 떠나게 된 일과 별개로, 그곳에서 하던 일은 여전히 좋았다는 거예요.";

const chapters = [
  {
    title: (
      <>
        내 나이의 이야기를
        <br />
        찾아보세요
      </>
    ),
    body: "만 20세부터 39세까지, 나이를 고르면 그 시절을 지나온 사람들을 만날 수 있어요. 마음이 가는 제목을 눌러 이야기를 읽어보세요.",
  },
  {
    title: (
      <>
        마음에 남은 한 문장을
        <br />
        담아두세요
      </>
    ),
    body: "‘그 이후 보기’를 누르고 마음에 남는 문장을 골라보세요. 한 사람마다 한 문장씩 담고, 인물 도감의 ‘문장’ 탭에서 다시 읽을 수 있어요.",
  },
];

function EntryCard({ story = jobs }: { story?: typeof jobs }) {
  return (
    <div className="demo-entry" style={accent(story.id)}>
      <b>{story.topic}</b>
      <strong>{story.title}</strong>
      <Photo id={story.id} mode="print" />
      <small>
        {story.name} · {story.age}세
      </small>
    </div>
  );
}
function Quote() {
  return (
    <div className="demo-quote" style={accent(jobs.id)}>
      <Photo id={jobs.id} mode="print" />
      <div className="demo-quote-head">
        <Icon name="bookmark" />
        {brandName}
      </div>
      <p>{sentence}</p>
      <small>
        {jobs.name} · {jobs.age}세
      </small>
    </div>
  );
}
function PhoneContent({ save, scene }: { save: boolean; scene: number }) {
  if (save)
    return scene === 2 ? (
      <>
        <div className="demo-bar">인물 도감</div>
        <div className="demo-tabs">
          <span>인물</span>
          <b>문장</b>
        </div>
        <div className="demo-search">
          <Icon name="search" />
          이름이나 문장으로 찾기
        </div>
        <Quote />
        <small className="demo-edit">문장 변경</small>
      </>
    ) : (
      <>
        <div className="demo-bar">그 이후</div>
        <h4>다시 초보자가 된 잡스</h4>
        <p>
          잡스는 넥스트라는 회사를 새로 시작했어요. 훗날 그는 확신이 줄어든 대신
          다시 초보자가 된 가벼움도 있었다고 회고했어요.
        </p>
        <strong className="demo-today">오늘의 한 문장</strong>
        <Quote />
        <div className="demo-dots">
          <b>▪</b> ▪ ▪
        </div>
        <div className="demo-button tap">
          {scene === 0 ? "이 문장 담기" : "모은 문장 보기"}
        </div>
      </>
    );
  if (scene === 0)
    return (
      <>
        <div className="demo-brand">
          {brandName}
          <Icon name="library" />
        </div>
        <h4>나만 뒤처진 것 같은 날</h4>
        <p>내 나이의 그들도 고민이 있었을까요?</p>
        <EntryCard />
        <strong>내 나이</strong>
        <div className="demo-number">
          <i>−</i>
          <span>
            <b>29</b>
            <b>30</b>
          </span>
          <i>+</i>
        </div>
        <div className="demo-button tap">내 나이의 이야기 열기</div>
      </>
    );
  if (scene === 1)
    return (
      <>
        <div className="demo-bar">나이별 이야기</div>
        <h4>
          <em>30</em>세의 이야기
        </h4>
        <p>마음이 가는 이야기 한 편을 골라보세요.</p>
        <div className="demo-results">
          <div className="tap">
            <EntryCard />
          </div>
          <EntryCard story={secondStory} />
        </div>
      </>
    );
  return (
    <>
      <div className="demo-bar">{jobs.name}</div>
      <EntryCard />
      <p>애플을 떠난 잡스는 몇 달 동안 무엇을 해야 할지 몰랐어요.</p>
      <p>시간이 조금 지나서야 한 가지를 알아차렸어요.</p>
      <p>{sentence}</p>
      <div className="demo-button">그 이후 보기</div>
    </>
  );
}

function Walkthrough({ index }: { index: number }) {
  const { title, body } = chapters[index];
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scene, choose] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setPlaying(!motion.matches);
    change();
    motion.addEventListener("change", change);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(element.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", change);
    };
  }, []);
  const running = playing && visible;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => choose((n) => (n + 1) % 3), 3600);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <section
      className="chapter walkthrough"
      id={index === 0 ? "guide" : undefined}
    >
      <div className="instructions">
        <span className="chapter-label">
          How It Works <span>0{index + 1}</span>
        </span>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <div
        className="phone-stage"
        ref={element}
        data-running={running}
        aria-hidden="true"
      >
        <div className="device">
          <div className="glass">
            <div className="status-bar">
              9:41
              <i />
              <svg viewBox="0 0 44 12" width="40" fill="currentColor">
                <path d="M0 7h2v4H0zm4-2h2v6H4zm4-2h2v8H8zm4-2h2v10h-2zM17 4Q23-2 29 4l-1 1Q23 1 18 5zm2 2q4-4 8 0l-1 1q-3-3-6 0zm2 2q2-2 4 0l-2 3zM31 2h11v8H31zm12 2h1v4h-1z" />
              </svg>
            </div>
            <div key={scene} className="demo-screen">
              <PhoneContent scene={scene} save={index === 1} />
            </div>
            <div className="home-indicator" />
          </div>
        </div>
      </div>
    </section>
  );
}
export function Guide() {
  return (
    <>
      <Walkthrough index={0} />
      <Walkthrough index={1} />
    </>
  );
}
