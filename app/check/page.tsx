import { WideScreenOnly } from "../wide-screen-only";
import { SentenceList } from "./sentence-list";

export default function CheckPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">문서 확인</h1>
      <WideScreenOnly>
        <SentenceList />
      </WideScreenOnly>
    </main>
  );
}
