import * as pdfjs from "pdfjs-dist";
import type { TextItem } from "pdfjs-dist/types/src/display/api";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export type ExtractResult = {
  text: string;
  status: "indexed" | "partial" | "no_text" | "unsupported" | "failed";
  note: string;
};

const MAX_CHARS = 400_000;

export async function extractText(file: File): Promise<ExtractResult> {
  const name = file.name.toLowerCase();

  try {
    if (name.endsWith(".pdf") || file.type === "application/pdf") {
      return await extractPdf(file);
    }
    if (/\.(docx|docm)$/i.test(name)) {
      return await extractDocx(file);
    }
    if (/\.pptx$/i.test(name)) {
      const text = await readPptxText(await file.arrayBuffer());
      const cleaned = clean(text);
      if (!cleaned)
        return { text: "", status: "no_text", note: "This presentation had no readable text." };
      return trim(cleaned, "indexed", "");
    }
    if (/\.(txt|md|csv)$/i.test(name) || file.type === "text/plain") {
      const raw = await file.text();
      const text = clean(raw);
      if (!text) return { text: "", status: "no_text", note: "This file had no readable text." };
      return trim(text, "indexed", "");
    }
    return {
      text: "",
      status: "unsupported",
      note: "This format is not supported for reading. The file is saved, but Serria cannot study from it.",
    };
  } catch {
    return {
      text: "",
      status: "failed",
      note: "We could not read the text in this file. The file itself is saved and can still be opened.",
    };
  }
}

async function extractPdf(file: File): Promise<ExtractResult> {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  let text = "";
  for (let page = 1; page <= doc.numPages; page++) {
    const content = await (await doc.getPage(page)).getTextContent();
    text += content.items
      .map((item) => ("str" in (item as TextItem) ? (item as TextItem).str : ""))
      .join(" ")
      .replace(/\s+/g, " ");
    text += "\n\n";
    if (text.length > MAX_CHARS) break;
  }
  const cleaned = clean(text);
  if (!cleaned) {
    return {
      text: "",
      status: "no_text",
      note: "This PDF appears to be scanned images without selectable text. The file is saved, but Serria cannot study from it.",
    };
  }
  return trim(cleaned, "indexed", "");
}

async function extractDocx(file: File): Promise<ExtractResult> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  const cleaned = clean(result.value);
  if (!cleaned) return { text: "", status: "no_text", note: "This file had no readable text." };
  return trim(cleaned, "indexed", "");
}

async function readPptxText(buffer: ArrayBuffer): Promise<string> {
  // Minimal ZIP local-file-header reader for slide XML text.
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder();
  let out = "";
  let i = 0;
  while (i < bytes.length - 4) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x03 &&
      bytes[i + 3] === 0x04
    ) {
      const method = bytes[i + 8] | (bytes[i + 9] << 8);
      const compressedSize =
        bytes[i + 18] |
        (bytes[i + 19] << 8) |
        (bytes[i + 20] << 16) |
        (bytes[i + 21] << 24);
      const fileNameLen = bytes[i + 26] | (bytes[i + 27] << 8);
      const extraLen = bytes[i + 28] | (bytes[i + 29] << 8);
      const fileName = decoder.decode(bytes.slice(i + 30, i + 30 + fileNameLen));
      const dataStart = i + 30 + fileNameLen + extraLen;
      if (/ppt\/slides\/slide\d+\.xml$/.test(fileName) && method === 0) {
        const xml = decoder.decode(bytes.slice(dataStart, dataStart + compressedSize));
        out +=
          [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join(" ") + "\n\n";
      }
      i = dataStart + compressedSize;
    } else {
      i++;
    }
  }
  return out;
}

function clean(raw: string): string {
  return raw
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function trim(
  text: string,
  ok: ExtractResult["status"],
  note: string,
): ExtractResult {
  if (text.length <= MAX_CHARS) return { text, status: ok, note };
  return {
    text: text.slice(0, MAX_CHARS),
    status: "partial",
    note: "This document is very large, so only the first part was read for study and AI answers.",
  };
}
