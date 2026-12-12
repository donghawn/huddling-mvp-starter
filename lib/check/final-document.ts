// 팀장에게 넘길 글을 만든다. (S9, decisions.md D11)
// 맨 위에 확인 완료 문구, 그 아래에 고친 뒤의 문서 전체.

import { splitLineIntoSentences } from "./sentences";
import type { Decision, StoredCompletion } from "./storage";

// 확인 완료 문구. 화면과 복사되는 글에 같은 문구를 쓴다.
export function completionSummary(completion: StoredCompletion): string {
  const date = new Date(completion.completedAt).toLocaleDateString("ko-KR");
  return (
    `${date} 확인 · 표시된 문장 ${completion.flaggedCount.toLocaleString()}개 ` +
    `(바꿈 ${completion.replacedCount.toLocaleString()}개, ` +
    `고침 ${completion.editedCount.toLocaleString()}개, ` +
    `그대로 둠 ${completion.keptCount.toLocaleString()}개)`
  );
}

// 고친 뒤의 문서. 원래 문서의 줄 나눔과 빈 줄을 그대로 따른다.
// decisions의 번호는 splitSentences가 돌려주는 문장 순서(0부터)와 같다.
export function buildFinalDocument(
  documentText: string,
  decisions: Record<string, Decision>,
): string {
  const lines: string[] = [];
  let index = 0;

  for (const rawLine of documentText.split(/\r?\n/)) {
    if (rawLine.trim() === "") {
      lines.push("");
      continue;
    }
    const kept: string[] = [];
    for (const sentence of splitLineIntoSentences(rawLine)) {
      const decision = decisions[index];
      index += 1;
      // 고쳤거나 제안으로 바꾼 문장은 바뀐 글을, 나머지는 원래 문장을 쓴다.
      const text =
        decision && decision.action !== "kept" ? decision.text : sentence;
      if (text !== "") kept.push(text); // 빈 글자는 지운 문장이다.
    }
    // 문장을 모두 지운 줄은 줄째로 뺀다.
    if (kept.length > 0) lines.push(kept.join(" "));
  }

  // 지운 줄 때문에 빈 줄이 여러 개 이어지면 하나로 줄인다.
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function buildHandoffText(
  documentText: string,
  decisions: Record<string, Decision>,
  completion: StoredCompletion,
): string {
  return (
    `[확인 완료] ${completionSummary(completion)}\n\n` +
    buildFinalDocument(documentText, decisions)
  );
}
