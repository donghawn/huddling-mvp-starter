// 문장 나누기 (decisions.md D5)
// - 줄바꿈에서 나눈다. 제목이나 글머리 기호 한 줄도 문장 하나로 센다.
// - 한 줄 안에서는 마침표·물음표·느낌표 뒤의 띄어쓰기에서 나눈다.
// - "3.5%"처럼 숫자 사이의 점은 나누지 않는다.

// 줄 맨 앞의 글머리 기호나 번호. 예: "- ", "• ", "1. ", "2) "
const LIST_MARKER = /^(?:[-*•·▪◦]|\d+[.)])(?:\s+|$)/;

// 마침표·물음표·느낌표 바로 뒤에 오는 띄어쓰기
const SENTENCE_BREAK = /(?<=[.?!])\s+/;

// 한 줄을 문장으로 나눈다. 빈 줄이나 글머리 기호만 있는 줄은 빈 목록.
export function splitLineIntoSentences(rawLine: string): string[] {
  const line = rawLine.trim();
  if (line === "") return [];

  // 글머리 기호는 첫 문장에 붙여 둔다. ("1."이 혼자 문장이 되지 않게)
  const marker = line.match(LIST_MARKER)?.[0] ?? "";
  const parts = line
    .slice(marker.length)
    .split(SENTENCE_BREAK)
    .map((part) => part.trim())
    .filter((part) => part !== "");

  if (parts.length === 0) return []; // 글머리 기호만 있는 줄
  parts[0] = marker + parts[0];
  return parts;
}

export function splitSentences(text: string): string[] {
  return text.split(/\r?\n/).flatMap(splitLineIntoSentences);
}
