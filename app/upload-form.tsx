"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { recordUploaded } from "@/app/actions";
import { splitSentences } from "@/lib/check/sentences";
import { DOCUMENT_MAX_LENGTH, SOURCE_MAX_LENGTH } from "@/lib/check/limits";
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

export function UploadForm() {
  const router = useRouter();
  const [documentText, setDocumentText] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [isPending, startTransition] = useTransition();

  const blockReason = getBlockReason(documentText, sourceText);

  function handleUpload() {
    if (blockReason) return;
    const sentences = splitSentences(documentText);
    const checkId = crypto.randomUUID();

    // 내용은 내 브라우저에만 둔다.
    saveCurrentCheck({
      checkId,
      documentText,
      sourceText,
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
      <TextField
        id="source"
        label="바탕 자료"
        hint="AI에게 준 원래 자료(회의록, 리서치 자료 등)를 붙여 넣어요. 여러 개면 이어 붙여요."
        value={sourceText}
        maxLength={SOURCE_MAX_LENGTH}
        onChange={setSourceText}
      />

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
