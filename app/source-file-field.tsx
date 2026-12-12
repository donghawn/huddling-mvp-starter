"use client";

import { useRef, useState, type ReactNode } from "react";
import { joinPages, readSourceFile } from "@/lib/check/file-text";

// 파일을 읽은 뒤의 상태
type FileState =
  | { status: "idle" }
  | { status: "reading" }
  | { status: "error"; reason: string }
  | { status: "done"; pageCount: number; unreadPages: number[] };

// 읽지 못한 쪽을 어떻게 할지 (decisions.md D4)
// - pending: 아직 고르지 않았다
// - continue: 그대로 계속한다
// - paste: 그 쪽 내용을 붙여 넣는다
type UnreadChoice = "pending" | "continue" | "paste";

const REASON_READING = "파일을 읽는 중이에요. 잠시만 기다려 주세요.";
const REASON_CHOOSE = "읽지 못한 쪽을 어떻게 할지 골라 주세요.";

// 바탕 자료를 파일로 올리는 칸 (slices.md S2, S3)
// 파일은 서버로 보내지 않고, 이 브라우저 안에서 글자만 꺼낸다.
export function SourceFileField(props: {
  // 파일에서 읽어 온 글자를 알린다. 읽지 못했으면 빈 글자.
  onFileText: (text: string) => void;
  // 읽지 못한 쪽 대신 붙여 넣은 글
  extraText: string;
  onExtraTextChange: (text: string) => void;
  // 올리기 버튼을 막아야 하는 이유를 알린다. 막지 않아도 되면 null.
  onBlockReasonChange: (reason: string | null) => void;
  // 파일 글자와 붙여 넣은 글을 합친 글자 수와, 넘으면 안 되는 글자 수
  totalLength: number;
  maxLength: number;
  // 읽어 온 글자를 보여 주는 칸
  children: ReactNode;
}) {
  const [fileState, setFileState] = useState<FileState>({ status: "idle" });
  const [choice, setChoice] = useState<UnreadChoice>("pending");
  // 가장 마지막에 고른 파일의 번호. 먼저 고른 파일이 늦게 읽혀도 무시한다.
  const latestRead = useRef(0);

  async function handleFileChange(file: File | undefined) {
    const readId = ++latestRead.current;

    // 앞에서 읽은 것은 모두 지우고 다시 시작한다.
    props.onFileText("");
    props.onExtraTextChange("");
    setChoice("pending");

    if (!file) {
      setFileState({ status: "idle" });
      props.onBlockReasonChange(null);
      return;
    }

    setFileState({ status: "reading" });
    props.onBlockReasonChange(REASON_READING);

    const result = await readSourceFile(file).catch((error) => {
      console.error("파일을 읽지 못했어요.", error);
      return {
        ok: false as const,
        reason: "파일을 읽지 못했어요. 다시 골라 주세요.",
      };
    });
    if (readId !== latestRead.current) return;

    if (!result.ok) {
      setFileState({ status: "error", reason: result.reason });
      props.onBlockReasonChange(null);
      return;
    }

    const { pages, unreadPages } = result.text;
    setFileState({ status: "done", pageCount: pages.length, unreadPages });
    props.onFileText(joinPages(pages));

    const someUnread =
      unreadPages.length > 0 && unreadPages.length < pages.length;
    props.onBlockReasonChange(someUnread ? REASON_CHOOSE : null);
  }

  function handleChoice(next: "continue" | "paste") {
    setChoice(next);
    props.onBlockReasonChange(null);
    // 그대로 계속하면 붙여 넣던 글은 쓰지 않는다.
    if (next === "continue") props.onExtraTextChange("");
  }

  const isDone = fileState.status === "done";
  const unreadPages = isDone ? fileState.unreadPages : [];
  const pageCount = isDone ? fileState.pageCount : 0;
  const allUnread = isDone && unreadPages.length === pageCount;
  const someUnread = isDone && unreadPages.length > 0 && !allUnread;
  const showExtraField = allUnread || (someUnread && choice === "paste");
  const isOver = props.totalLength > props.maxLength;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="source-file" className="font-semibold">
          바탕 자료 파일
        </label>
        <p className="text-sm text-neutral-500">
          PDF(.pdf)나 파워포인트(.pptx) 파일 1개를 골라요. 10MB, 50쪽까지 올릴
          수 있어요. 파일은 서버로 보내지 않고, 이 브라우저에서 글자만 꺼내요.
        </p>
        <input
          id="source-file"
          type="file"
          accept=".pdf,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation"
          onChange={(event) => handleFileChange(event.target.files?.[0])}
          className="rounded border border-neutral-400 p-2 text-sm"
        />
      </div>

      {fileState.status === "reading" && (
        <p role="status" className="text-sm text-neutral-500">
          파일을 읽는 중…
        </p>
      )}

      {fileState.status === "error" && (
        <p role="alert" className="text-sm font-semibold text-red-600">
          {fileState.reason}
        </p>
      )}

      {allUnread && (
        <p role="status" className="text-sm font-semibold text-red-600">
          이 파일에서는 글자를 한 쪽도 읽지 못했어요. 스캔한 그림으로만 된 파일
          같아요. 아래 칸에 내용을 직접 붙여 넣어 주세요.
        </p>
      )}

      {isDone && !allUnread && props.children}

      {someUnread && (
        <div className="flex flex-col gap-2 rounded border border-neutral-400 p-3">
          <p role="status" className="text-sm font-semibold">
            {pageCount}쪽 중 {unreadPages.length}쪽을 읽지 못했어요:{" "}
            {unreadPages.join(", ")}쪽
          </p>
          <p className="text-sm text-neutral-500">
            그림으로만 된 쪽은 글자를 읽지 못해요. 읽지 못한 쪽의 내용은 검사에
            쓰이지 않아요. 어떻게 할지 골라 주세요.
          </p>
          <div className="flex gap-2">
            <ChoiceButton
              label="그대로 계속"
              isChosen={choice === "continue"}
              onClick={() => handleChoice("continue")}
            />
            <ChoiceButton
              label="그 쪽 내용 붙여 넣기"
              isChosen={choice === "paste"}
              onClick={() => handleChoice("paste")}
            />
          </div>
        </div>
      )}

      {showExtraField && (
        <div className="flex flex-col gap-1">
          <label htmlFor="source-extra" className="font-semibold">
            읽지 못한 쪽의 내용
          </label>
          <p className="text-sm text-neutral-500">
            읽지 못한 쪽의 내용을 글자로 붙여 넣어요. 파일에서 읽은 글자 뒤에
            이어 붙어요.
          </p>
          <textarea
            id="source-extra"
            value={props.extraText}
            onChange={(event) => props.onExtraTextChange(event.target.value)}
            rows={6}
            className={`rounded border p-3 ${isOver ? "border-red-500" : "border-neutral-400"}`}
          />
          <p
            className={`text-right text-sm ${isOver ? "font-semibold text-red-600" : "text-neutral-500"}`}
          >
            파일 글자와 합쳐서 {props.totalLength.toLocaleString()} /{" "}
            {props.maxLength.toLocaleString()}자
          </p>
        </div>
      )}
    </div>
  );
}

function ChoiceButton(props: {
  label: string;
  isChosen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.isChosen}
      onClick={props.onClick}
      className={`rounded border px-3 py-1 text-sm ${props.isChosen ? "border-blue-600 bg-blue-600 text-white" : "border-neutral-400"}`}
    >
      {props.label}
    </button>
  );
}
