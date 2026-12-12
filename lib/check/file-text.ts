// 바탕 자료 파일(PDF, PPTX)에서 글자를 꺼낸다. (slices.md S2, S3)
// - 파일은 서버로 보내지 않는다. 내 브라우저 안에서만 읽는다. (decisions.md D12)
// - 쪽마다 글자를 꺼내고, 글자가 없는 쪽의 번호를 함께 돌려준다. (decisions.md D4)
//   그림으로만 된 쪽도 글자가 없으니 읽지 못한 쪽으로 센다.

import { SOURCE_FILE_MAX_BYTES, SOURCE_FILE_MAX_PAGES } from "./limits";

export type FileText = {
  // 쪽 순서대로의 글자. 읽지 못한 쪽은 빈 글자다.
  pages: string[];
  // 읽지 못한 쪽의 번호 (1부터 센다)
  unreadPages: number[];
};

export type ReadFileResult =
  { ok: true; text: FileText } | { ok: false; reason: string };

const MAX_MEGABYTES = SOURCE_FILE_MAX_BYTES / (1024 * 1024);

const REASON_WRONG_TYPE =
  "PDF(.pdf)와 파워포인트(.pptx) 파일만 읽을 수 있어요. 다른 파일은 내용을 복사해서 붙여 넣어 주세요.";
const REASON_OLD_PPT =
  "옛 파워포인트 파일(.ppt)은 읽을 수 없어요. .pptx와 .pdf만 읽을 수 있어요. 파워포인트에서 '다른 이름으로 저장'으로 .pptx나 PDF로 바꿔서 올려 주세요.";
const REASON_LOCKED_PPTX =
  "이 파워포인트 파일은 열 수 없어요. 암호가 걸려 있거나 옛 형식(.ppt)인 것 같아요. 암호를 풀거나 .pptx·PDF로 다시 저장해서 올려 주세요.";
const REASON_LOCKED_PDF =
  "암호가 걸린 PDF라서 열 수 없어요. 암호를 푼 파일을 올리거나 내용을 붙여 넣어 주세요.";
const REASON_BROKEN_PDF =
  "PDF 파일을 열 수 없어요. 파일이 깨졌거나 PDF가 아닌 것 같아요.";
const REASON_BROKEN_PPTX =
  "파워포인트 파일을 열 수 없어요. 파일이 깨졌거나 .pptx가 아닌 것 같아요.";

function tooManyPagesReason(pageCount: number) {
  return `파일이 ${pageCount}쪽이에요. ${SOURCE_FILE_MAX_PAGES}쪽까지만 올릴 수 있어요. 쪽을 줄여서 다시 올려 주세요.`;
}

// 쪽마다의 글자로 결과를 만든다. 글자가 없는 쪽은 읽지 못한 쪽으로 센다.
export function toFileText(pages: string[]): FileText {
  const unreadPages: number[] = [];
  pages.forEach((page, index) => {
    if (page.trim() === "") unreadPages.push(index + 1);
  });
  return { pages, unreadPages };
}

// 쪽들을 한 글로 잇는다. 쪽 사이는 빈 줄 하나로 띄운다.
// 쪽 번호 같은 표시는 넣지 않는다. (나중에 이 글에서 문장을 그대로 찾아야 한다)
export function joinPages(pages: string[]): string {
  return pages.filter((page) => page.trim() !== "").join("\n\n");
}

// 줄마다 띄어쓰기를 하나로 줄이고, 빈 줄은 뺀다.
function tidyLines(text: string): string {
  return text
    .split(/\r\n|\r|\n/)
    .map((line) => line.replace(/[ \t\f\v ]+/g, " ").trim())
    .filter((line) => line !== "")
    .join("\n");
}

// ───────── PDF ─────────

// pdf.js가 준 글자 조각들을 한 쪽의 글로 잇는다.
// 조각에 hasEOL이 있으면 그 뒤에서 줄을 바꾼다.
export function pdfItemsToText(items: ReadonlyArray<object>): string {
  let text = "";
  for (const item of items) {
    // 글자가 없는 조각(표시용 조각)은 건너뛴다.
    if (!("str" in item) || typeof item.str !== "string") continue;
    text += item.str;
    if ("hasEOL" in item && item.hasEOL === true) text += "\n";
  }
  return tidyLines(text);
}

async function readPdf(data: ArrayBuffer): Promise<ReadFileResult> {
  // pdf.js는 브라우저에서만 쓴다. 서버에서 돌지 않게 여기서 불러온다.
  const pdfjs = await import("pdfjs-dist");
  // pdf.js가 따로 돌리는 일꾼(worker) 파일의 주소
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(data) });
  try {
    const pdf = await loadingTask.promise;
    if (pdf.numPages > SOURCE_FILE_MAX_PAGES) {
      return { ok: false, reason: tooManyPagesReason(pdf.numPages) };
    }

    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(pdfItemsToText(content.items));
    }
    return { ok: true, text: toFileText(pages) };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "PasswordException") {
      return { ok: false, reason: REASON_LOCKED_PDF };
    }
    console.error("PDF를 읽지 못했어요.", error);
    return { ok: false, reason: REASON_BROKEN_PDF };
  } finally {
    // 다 읽었으면 파일 내용을 메모리에서 버린다.
    await loadingTask.destroy().catch(() => {});
  }
}

// ───────── PPTX ─────────

// .pptx는 zip 파일이다. 슬라이드는 이 이름으로 들어 있다.
const SLIDE_FILE = /^ppt\/slides\/slide(\d+)\.xml$/;

// 슬라이드 안의 글자 표시(<a:p>, <a:t>, <a:br>)가 속한 이름공간
const DRAWING_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";

function slideNumber(fileName: string): number | null {
  const match = fileName.match(SLIDE_FILE);
  return match ? Number(match[1]) : null;
}

// 슬라이드 XML 하나에서 글자를 꺼낸다. 문단(<a:p>) 하나가 한 줄이 된다.
function slideXmlToText(doc: Document): string {
  const lines: string[] = [];
  const paragraphs = doc.getElementsByTagNameNS(DRAWING_NS, "p");
  for (let p = 0; p < paragraphs.length; p++) {
    let line = "";
    const parts = paragraphs[p].getElementsByTagNameNS(DRAWING_NS, "*");
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part.localName === "t") line += part.textContent ?? "";
      // 문단 안의 줄바꿈
      if (part.localName === "br") line += "\n";
    }
    lines.push(line);
  }
  return tidyLines(lines.join("\n"));
}

function parseXmlInBrowser(xml: string): Document {
  return new DOMParser().parseFromString(xml, "application/xml");
}

// 이미 풀어 놓은 pptx(파일 이름 → 내용)에서 슬라이드마다 글자를 꺼낸다.
// 슬라이드는 파일 이름의 번호 순서(slide1, slide2, …, slide10)로 읽는다.
// parseXml은 XML 글자를 문서로 바꾸는 함수다. 브라우저에서는 넘기지 않아도 된다.
export function pptxSlidesToText(
  files: Record<string, Uint8Array>,
  parseXml: (xml: string) => Document = parseXmlInBrowser,
): FileText {
  const slideNames = Object.keys(files)
    .filter((name) => slideNumber(name) !== null)
    .sort((a, b) => slideNumber(a)! - slideNumber(b)!);

  const decoder = new TextDecoder("utf-8");
  const pages = slideNames.map((name) =>
    slideXmlToText(parseXml(decoder.decode(files[name]))),
  );
  return toFileText(pages);
}

async function readPptx(data: ArrayBuffer): Promise<ReadFileResult> {
  // zip을 푸는 도구도 파일을 고른 뒤에만 불러온다.
  const { unzipSync } = await import("fflate");
  const bytes = new Uint8Array(data);
  try {
    // 먼저 아무것도 풀지 않고 슬라이드가 몇 장인지만 센다.
    let slideCount = 0;
    unzipSync(bytes, {
      filter: (file) => {
        if (SLIDE_FILE.test(file.name)) slideCount++;
        return false;
      },
    });
    if (slideCount === 0) return { ok: false, reason: REASON_BROKEN_PPTX };
    if (slideCount > SOURCE_FILE_MAX_PAGES) {
      return { ok: false, reason: tooManyPagesReason(slideCount) };
    }

    // 슬라이드 파일만 푼다. (그림 같은 다른 파일은 풀지 않는다)
    const files = unzipSync(bytes, {
      filter: (file) => SLIDE_FILE.test(file.name),
    });
    return { ok: true, text: pptxSlidesToText(files) };
  } catch (error) {
    console.error("파워포인트 파일을 읽지 못했어요.", error);
    return { ok: false, reason: REASON_BROKEN_PPTX };
  }
}

// ───────── 파일 종류 가리기 ─────────

function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

// 옛 오피스 파일(.ppt)과 암호가 걸린 오피스 파일은 맨 앞이 이 숫자들로 시작한다.
const OLD_OFFICE_HEAD = [0xd0, 0xcf, 0x11, 0xe0];

function startsWithOldOfficeHead(data: ArrayBuffer): boolean {
  const head = new Uint8Array(data.slice(0, OLD_OFFICE_HEAD.length));
  return (
    head.length === OLD_OFFICE_HEAD.length &&
    OLD_OFFICE_HEAD.every((byte, index) => head[index] === byte)
  );
}

// 파일 하나를 읽어 쪽마다의 글자를 돌려준다.
// 읽을 수 없으면 화면에 보여 줄 이유(reason)를 돌려준다.
export async function readSourceFile(file: File): Promise<ReadFileResult> {
  // 크기는 파일을 열기 전에 본다. (decisions.md D3)
  if (file.size > SOURCE_FILE_MAX_BYTES) {
    // 10MB를 아주 조금 넘는 파일이 "10.0MB"로 보이지 않게 올림한다.
    const megabytes = (
      Math.ceil((file.size / (1024 * 1024)) * 10) / 10
    ).toFixed(1);
    return {
      ok: false,
      reason: `파일이 ${MAX_MEGABYTES}MB를 넘었어요. (지금 ${megabytes}MB) 파일을 줄이거나 내용을 붙여 넣어 주세요.`,
    };
  }
  if (file.size === 0) {
    return { ok: false, reason: "빈 파일이에요. 다른 파일을 골라 주세요." };
  }

  const extension = getExtension(file.name);
  if (extension === "ppt") return { ok: false, reason: REASON_OLD_PPT };
  if (extension !== "pdf" && extension !== "pptx") {
    return { ok: false, reason: REASON_WRONG_TYPE };
  }

  let data: ArrayBuffer;
  try {
    data = await file.arrayBuffer();
  } catch (error) {
    console.error("파일을 열지 못했어요.", error);
    return {
      ok: false,
      reason: "파일을 열 수 없어요. 파일을 다시 골라 주세요.",
    };
  }

  if (extension === "pdf") return readPdf(data);
  // 이름은 .pptx인데 속은 옛 형식이거나 암호가 걸린 파일
  if (startsWithOldOfficeHead(data)) {
    return { ok: false, reason: REASON_LOCKED_PPTX };
  }
  return readPptx(data);
}
