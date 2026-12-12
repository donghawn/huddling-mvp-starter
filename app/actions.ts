"use server";

import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type UploadedRecord = {
  visitorId: string;
  checkId: string;
  sentenceCount: number;
};

// "올렸다"는 기록 한 줄을 DB에 넣는다.
// 받는 것은 번호 두 개와 문장 수뿐이다. 문서 내용은 받지 않는다. (D12, D15)
export async function recordUploaded(
  record: UploadedRecord,
): Promise<{ ok: boolean }> {
  // 이 함수는 화면 밖에서도 직접 부를 수 있어서, 받은 값을 다시 확인한다.
  const valid =
    UUID.test(record.visitorId) &&
    UUID.test(record.checkId) &&
    Number.isInteger(record.sentenceCount) &&
    record.sentenceCount >= 1 &&
    record.sentenceCount <= 10000;
  if (!valid) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.from("check_events").insert({
    visitor_id: record.visitorId,
    check_id: record.checkId,
    event: "uploaded",
    sentence_count: record.sentenceCount,
  });

  if (error) {
    console.error("check_events 기록 실패:", error.code, error.message);
    return { ok: false };
  }
  return { ok: true };
}
