import { UploadForm } from "./upload-form";
import { WideScreenOnly } from "./wide-screen-only";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          AI가 쓴 문서 확인
        </h1>
        <p className="text-neutral-500">
          문서와 바탕 자료를 붙여 넣고 올려요. 올린 내용은 내 브라우저에만
          저장돼요.
        </p>
      </header>
      <WideScreenOnly>
        <UploadForm />
      </WideScreenOnly>
    </main>
  );
}
