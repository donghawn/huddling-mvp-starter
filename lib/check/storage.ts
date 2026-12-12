// 올린 문서와 바탕 자료를 "내 브라우저에만" 두는 곳 (decisions.md D12)
// 서버나 DB로는 보내지 않는다.

// 올릴 수 있는 글자 수 (decisions.md D3)
export const DOCUMENT_MAX_LENGTH = 5000;
export const SOURCE_MAX_LENGTH = 30000;

const CURRENT_CHECK_KEY = "doc-check:current";
const VISITOR_ID_KEY = "doc-check:visitor-id";

export type StoredCheck = {
  checkId: string;
  documentText: string;
  sourceText: string;
  uploadedAt: string;
};

export function saveCurrentCheck(check: StoredCheck) {
  window.localStorage.setItem(CURRENT_CHECK_KEY, JSON.stringify(check));
}

// 저장된 글자 그대로 돌려준다. 없으면 null.
export function readCurrentCheckRaw(): string | null {
  return window.localStorage.getItem(CURRENT_CHECK_KEY);
}

export function parseStoredCheck(raw: string | null): StoredCheck | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredCheck>;
    if (
      typeof value.checkId === "string" &&
      typeof value.documentText === "string" &&
      typeof value.sourceText === "string" &&
      typeof value.uploadedAt === "string"
    ) {
      return value as StoredCheck;
    }
  } catch {
    // 저장된 내용이 깨져 있으면 올린 것이 없는 것으로 본다.
  }
  return null;
}

// 브라우저마다 하나씩 만드는 이름 없는 번호 (decisions.md D15)
export function getVisitorId(): string {
  const saved = window.localStorage.getItem(VISITOR_ID_KEY);
  if (saved) return saved;
  const created = crypto.randomUUID();
  window.localStorage.setItem(VISITOR_ID_KEY, created);
  return created;
}
