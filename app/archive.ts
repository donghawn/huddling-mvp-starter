export const brandName = "Life History";

export type LongStory = {
  body: string[];
  after: string;
  refs: string[][];
};
export type Story = {
  article?: LongStory;
  id: string;
  name: string;
  age: number;
  year: string;
  job: string;
  story: string;
  source: string;
  url: string;
  type: string;
  flow_stage?: number;
  summary?: string;
  after_story?: string;
  after_url?: string;
};
export const essays = [
  {
    id: "age-27-01",
    mood: "어떤 일을 하고 싶은지 모르겠어요",
    name: "빈센트 반 고흐",
    age: 27,
    year: "1880",
    topic: "갈 길이 보이지 않을 때",
    title: "여러 일을 그만둔 뒤,\n편지에 남은 작은 그림들",
    prompt:
      "그동안 했던 일 중, 누가 시키지 않아도 자꾸 손이 갔던 부분은 뭐였나요?",
  },
  {
    id: "age-30-01",
    mood: "다시 시작할 자신이 없어요",
    name: "스티브 잡스",
    age: 30,
    year: "1985",
    topic: "일터를 잃었을 때",
    title: "떠난 뒤 몇 달 동안,\n뭘 해야 할지 몰랐다",
    prompt: "지금의 회사나 직함이 달라져도 계속 하고 싶은 일은 무엇인가요?",
  },
  {
    id: "age-30-02",
    mood: "애쓴 만큼 반응이 없어서 속상해요",
    name: "봉준호",
    age: 30,
    year: "2000",
    topic: "반응이 아쉬울 때",
    title: "첫 영화를 본 사람이\n많지 않았다",
    prompt:
      "내가 만든 것을 써본 한 사람에게 어떤 순간이 기억에 남았는지 물어본다면 어떨까요?",
  },
  {
    id: "age-26-04",
    mood: "당장 생활비가 걱정돼요",
    name: "브라이언 체스키",
    age: 26,
    year: "2007",
    topic: "생활이 막막할 때",
    title: "집세를 걱정하던 두 사람의\n작은 실험",
    prompt: "지금 가진 도구만으로 한 사람에게 해볼 수 있는 작은 실험이 있나요?",
  },
];

export const portraits = [
  {
    name: "Vincent van Gogh",
    field: "미술",
    ink: "#079eea",
    text: "#006cab",
    photo: "van-gogh",
    credit: "The Metropolitan Museum of Art",
    license: "CC0",
    link: "https://www.metmuseum.org/art/collection/search/436532",
  },
  {
    name: "Steve Jobs",
    field: "기술",
    ink: "#23bb83",
    text: "#007752",
    photo: "jobs",
    credit: "Matthew Yohe at en.wikipedia",
    license: "3.0",
    link: "https://commons.wikimedia.org/wiki/File:Steve_Jobs_Headshot_2010_(cropped_6).jpg",
  },
  {
    name: "Bong Joon Ho",
    field: "영화",
    ink: "#f843a0",
    text: "#bb1464",
    photo: "bong",
    credit: "Jay Dixit",
    license: "4.0",
    link: "https://commons.wikimedia.org/wiki/File:Bong_Joon_Ho_at_Busan_Film_Festival%2C_smaller_(cropped).jpg",
  },
  {
    name: "Brian Chesky",
    field: "창업",
    ink: "#ff9400",
    text: "#a75700",
    photo: "chesky",
    credit: "Celeste Sloman",
    license: "4.0",
    link: "https://commons.wikimedia.org/wiki/File:Brian_Chesky_2025.jpg",
  },
];
