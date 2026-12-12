"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearAllCheckData } from "@/lib/check/storage";

// 보이지 않는 입력 칸에 글을 넣고 선택해서 복사하는 예전 방식. 성공하면 true.
function copyWithHiddenTextarea(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

// 확인을 마친 글을 복사하고, 올린 내용을 지운다. (S9)
// 서비스 안에서 넘기지 않는다. 복사한 글을 메신저나 메일로 직접 보낸다. (D11)
export function Handoff(props: {
  // 복사할 글. 아직 확인을 마치지 않았으면 null.
  copyText: string | null;
}) {
  const { copyText } = props;
  const router = useRouter();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const [askingToClear, setAskingToClear] = useState(false);

  async function copy() {
    if (copyText === null) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(copyText);
      copied = true;
    } catch {
      // 브라우저가 새 방식의 복사를 막으면 예전 방식으로 한 번 더 해 본다.
      copied = copyWithHiddenTextarea(copyText);
    }
    setCopyState(copied ? "copied" : "failed");
    setTimeout(() => setCopyState("idle"), 3000);
  }

  function clearEverything() {
    clearAllCheckData();
    router.push("/");
  }

  return (
    <div className="flex flex-col gap-3 rounded border border-neutral-300 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          disabled={copyText === null}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-neutral-400"
        >
          복사
        </button>
        <p role="status" className="text-sm">
          {copyText === null
            ? "표시된 문장을 모두 확인하면 복사할 수 있어요."
            : copyState === "copied"
              ? "복사했어요. 메신저나 메일에 붙여 넣어 보내세요."
              : copyState === "failed"
                ? "복사하지 못했어요. 다시 눌러 주세요."
                : "맨 위에 확인 완료 문구가 붙은, 고친 뒤의 문서가 복사돼요."}
        </p>
      </div>

      {askingToClear ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>
            이 브라우저에 있는 문서와 바탕 자료를 지워요. 되돌릴 수 없어요.
          </span>
          <button
            type="button"
            onClick={clearEverything}
            className="rounded bg-red-600 px-3 py-1 font-medium text-white"
          >
            지울게요
          </button>
          <button
            type="button"
            onClick={() => setAskingToClear(false)}
            className="rounded border border-neutral-400 px-3 py-1"
          >
            취소
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAskingToClear(true)}
          className="self-start rounded border border-neutral-400 px-3 py-1 text-sm"
        >
          지우기
        </button>
      )}
    </div>
  );
}
