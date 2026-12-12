// 문장 하나의 검사 결과 (S4, S5)
// 화면과 서버가 함께 쓴다.

export type SentenceReview = {
  // 바탕 자료에 없는 사실이 들어 있다. ('근거 없음')
  unsupported: boolean;
  // 어순이 맞지 않거나 문장이 어색하다. ('어색함')
  awkward: boolean;
  // 너무 추상적이라 무슨 말인지 알기 어렵다. ('추상적')
  abstract: boolean;
  // 바탕 자료에서 가장 가까운 부분. 찾지 못했으면 null.
  nearest: string | null;
  // 고친 문장 제안. 제안할 것이 없으면 null.
  suggestion: string | null;
};

// 표시가 하나라도 붙은 문장인지
export function isFlagged(review: SentenceReview): boolean {
  return review.unsupported || review.awkward || review.abstract;
}

// 문장에 붙은 표시 이름들
export function flagLabels(review: SentenceReview): string[] {
  const labels: string[] = [];
  if (review.unsupported) labels.push("근거 없음");
  if (review.awkward) labels.push("어색함");
  if (review.abstract) labels.push("추상적");
  return labels;
}
