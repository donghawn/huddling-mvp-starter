"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getRemainingReviews, recordUploaded } from "@/app/actions";
import { SourceFileField } from "@/app/source-file-field";
import { splitSentences } from "@/lib/check/sentences";
import {
  DAILY_REVIEW_LIMIT,
  DOCUMENT_MAX_LENGTH,
  SOURCE_MAX_LENGTH,
} from "@/lib/check/limits";
import { getVisitorId, saveCurrentCheck } from "@/lib/check/storage";

// 버튼을 누를 수 없는 이유를 돌려준다. 누를 수 있으면 null.
function getBlockReason(documentText: string, sourceText: string) {
  if (documentText.length > DOCUMENT_MAX_LENGTH) {
    return `문서가 ${DOCUMENT_MAX_LENGTH.toLocaleString()}자를 넘었어요. 줄여서 다시 넣어 주세요.`;
  }
  if (sourceText.length > SOURCE_MAX_LENGTH) {
    return `바탕 자료가 ${SOURCE_MAX_LENGTH.toLocaleString()}자를 넘었어요. 줄여서 다시 넣어 주세요.`;
  }
  if (documentText.trim() === "" || sourceText.trim() === "") {
    return "문서와 바탕 자료를 모두 붙여 넣어 주세요.";
  }
  return null;
}

// 바탕 자료를 넣는 방법 (decisions.md D2: 붙여 넣은 글 1개 또는 파일 1개)
type SourceMode = "paste" | "file";

export function UploadForm() {
  const router = useRouter();
  const [documentText, setDocumentText] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [isPending, startTransition] = useTransition();

  // 바탕 자료를 붙여 넣을지, 파일로 올릴지 (S2)
  const [sourceMode, setSourceMode] = useState<SourceMode>("paste");
  // 파일에서 읽지 못한 쪽 대신 붙여 넣은 글 (S3)
  const [extraSourceText, setExtraSourceText] = useState("");
  // 파일 때문에 올리기를 막아야 하는 이유. 없으면 null.
  const [fileBlockReason, setFileBlockReason] = useState<string | null>(null);

  // 실제로 올라가는 바탕 자료.
  // 파일로 올릴 때는 파일 글자 뒤에, 빈 줄을 두고 붙여 넣은 글을 잇는다.
  const finalSourceText =
    sourceMode === "file" && extraSourceText.trim() !== ""
      ? [sourceText, extraSourceText]
          .filter((text) => text.trim() !== "")
          .join("\n\n")
      : sourceText;

  function changeSourceMode(mode: SourceMode) {
    if (mode === sourceMode) return;
    // 붙여 넣기로 바꾸면 지금까지 읽은 글자를 그대로 가져간다.
    // 파일 올리기로 바꾸면 비우고 새로 시작한다.
    setSourceText(mode === "paste" ? finalSourceText : "");
    setExtraSourceText("");
    setFileBlockReason(null);
    setSourceMode(mode);
  }

  // 오늘 남은 검사 횟수. 아직 모르거나 세지 못했으면 null. (S10)
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;
    getRemainingReviews(getVisitorId())
      .then((result) => {
        if (!ignore) setRemaining(result.remaining);
      })
      .catch(() => {
        // 세지 못해도 올릴 수는 있다. 서버가 검사 전에 한 번 더 확인한다.
      });
    return () => {
      ignore = true;
    };
  }, []);

  const blockReason =
    remaining === 0
      ? `오늘은 ${DAILY_REVIEW_LIMIT}번을 모두 썼어요. 내일 다시 써 주세요.`
      : (getFileBlockReason() ?? getBlockReason(documentText, finalSourceText));

  // 파일로 올릴 때만 따로 막는 이유. 붙여 넣기일 때는 항상 null.
  function getFileBlockReason() {
    if (sourceMode !== "file") return null;
    if (fileBlockReason) return fileBlockReason;
    if (finalSourceText.trim() === "") {
      return "문서를 붙여 넣고, 바탕 자료 파일을 골라 주세요.";
    }
    return null;
  }

  function handleUpload() {
    if (blockReason) return;
    const sentences = splitSentences(documentText);
    const checkId = crypto.randomUUID();

    // 내용은 내 브라우저에만 둔다.
    saveCurrentCheck({
      checkId,
      documentText,
      sourceText: finalSourceText,
      uploadedAt: new Date().toISOString(),
    });

    startTransition(async () => {
      // 서버에는 번호와 문장 수만 보낸다.
      // 기록이 실패해도 확인은 계속할 수 있게 다음 화면으로 넘어간다.
      try {
        await recordUploaded({
          visitorId: getVisitorId(),
          checkId,
          sentenceCount: sentences.length,
        });
      } catch (error) {
        console.error("올림 기록을 보내지 못했어요.", error);
      }
      router.push("/check");
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <TextField
        id="document"
        label="AI가 쓴 문서"
        hint="확인받을 글을 붙여 넣어요."
        value={documentText}
        maxLength={DOCUMENT_MAX_LENGTH}
        onChange={setDocumentText}
      />

      <fieldset className="flex gap-4">
        <legend className="font-semibold">바탕 자료를 넣는 방법</legend>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="source-mode"
            checked={sourceMode === "paste"}
            onChange={() => changeSourceMode("paste")}
          />
          붙여 넣기
        </label>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="source-mode"
            checked={sourceMode === "file"}
            onChange={() => changeSourceMode("file")}
          />
          파일 올리기
        </label>
      </fieldset>

      {sourceMode === "paste" ? (
        <TextField
          id="source"
          label="바탕 자료"
          hint="AI에게 준 원래 자료(회의록, 리서치 자료 등)를 붙여 넣어요. 여러 개면 이어 붙여요."
          value={sourceText}
          maxLength={SOURCE_MAX_LENGTH}
          onChange={setSourceText}
        />
      ) : (
        <SourceFileField
          onFileText={setSourceText}
          extraText={extraSourceText}
          onExtraTextChange={setExtraSourceText}
          onBlockReasonChange={setFileBlockReason}
          totalLength={finalSourceText.length}
          maxLength={SOURCE_MAX_LENGTH}
        >
          <TextField
            id="source"
            label="파일에서 읽어 온 글자"
            hint="이 글자가 바탕 자료로 쓰여요. 틀린 곳이 있으면 여기서 고칠 수 있어요."
            value={sourceText}
            maxLength={SOURCE_MAX_LENGTH}
            onChange={setSourceText}
          />
        </SourceFileField>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleUpload}
          disabled={blockReason !== null || isPending}
          className="self-start rounded bg-blue-600 px-5 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-neutral-400"
        >
          {isPending ? "올리는 중…" : "올리기"}
        </button>
        {blockReason && (
          <p role="status" className="text-sm text-neutral-500">
            {blockReason}
          </p>
        )}
        {remaining !== null && remaining > 0 && (
          <p className="text-sm text-neutral-500">
            오늘 {remaining}번 더 검사할 수 있어요. (하루 {DAILY_REVIEW_LIMIT}
            번)
          </p>
        )}
        <p className="text-sm text-neutral-500">
          검사를 위해 내용이 AI 서비스(Anthropic)로 전송돼요. 회사 규정을
          확인하고 올려 주세요.
        </p>
      </div>
    </div>
  );
}

function TextField(props: {
  id: string;
  label: string;
  hint: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  const isOver = props.value.length > props.maxLength;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="font-semibold">
        {props.label}
      </label>
      <p className="text-sm text-neutral-500">{props.hint}</p>
      <textarea
        id={props.id}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        rows={8}
        className={`rounded border p-3 ${isOver ? "border-red-500" : "border-neutral-400"}`}
      />
      <p
        className={`text-right text-sm ${isOver ? "font-semibold text-red-600" : "text-neutral-500"}`}
      >
        {props.value.length.toLocaleString()} /{" "}
        {props.maxLength.toLocaleString()}자
      </p>
    </div>
  );
}
