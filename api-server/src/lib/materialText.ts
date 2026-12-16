import { OfficeParser } from "officeparser";

export const MAX_EXTRACTED_TEXT_LENGTH = 400_000;

export type MaterialTextResult = {
  text: string | null;
  status: "indexed" | "partial" | "no_text" | "unsupported" | "failed";
};

function cleanText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractMaterialText(
  buffer: Buffer,
  fileName: string,
): Promise<MaterialTextResult> {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";

  if (extension === "txt") {
    const text = cleanText(new TextDecoder("utf-8").decode(buffer));
    if (!text) return { text: null, status: "no_text" };
    return text.length > MAX_EXTRACTED_TEXT_LENGTH
      ? {
          text: text.slice(0, MAX_EXTRACTED_TEXT_LENGTH),
          status: "partial",
        }
      : { text, status: "indexed" };
  }

  if (extension === "doc" || extension === "ppt") {
    return { text: null, status: "unsupported" };
  }

  if (!["pdf", "docx", "pptx"].includes(extension)) {
    return { text: null, status: "unsupported" };
  }

  const document = await OfficeParser.parseOffice(buffer, {
    ocr: false,
    extractAttachments: false,
  });
  const extracted = await document.to("text", {
    includeImages: false,
    textConfig: {
      preserveLayout: false,
      renderNotes: true,
    },
  });
  const text = cleanText(extracted.value);

  if (!text) return { text: null, status: "no_text" };
  return text.length > MAX_EXTRACTED_TEXT_LENGTH
    ? {
        text: text.slice(0, MAX_EXTRACTED_TEXT_LENGTH),
        status: "partial",
      }
    : { text, status: "indexed" };
}
