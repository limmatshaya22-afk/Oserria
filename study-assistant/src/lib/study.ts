// Turns raw extracted document text into a simple, honest learning structure:
// headings in the text become topics. Nothing is invented — only what the
// document itself contains.

export type Organised = {
  unitTitle: string;
  topics: { title: string; content: string; summary: string }[];
};

const NUMBERED =
  /^\s*(?:chapter|unit|module|part|section)\s+([0-9IVXivx]+)\s*[:.\u2013\u2014-]?\s*(.*)$/i;
const ALL_CAPS = /^[A-Z0-9][A-Z0-9 \-:'&]{8,80}$/;

export function organise(rawText: string): Organised {
  const text = rawText.trim();
  if (!text) return { unitTitle: "Study material", topics: [] };

  const blocks = text
    .split(/\n{2,}|(?<=[.!?])\s{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const sections: { title: string; content: string[] }[] = [];
  let current: { title: string; content: string[] } | null = null;

  for (const block of blocks) {
    const firstLine = block.split("\n")[0]?.trim() ?? "";
    const isHeading =
      (NUMBERED.test(firstLine) && firstLine.length < 100) ||
      (ALL_CAPS.test(firstLine) && firstLine.length < 90);

    if (isHeading) {
      if (current && current.content.length > 0) sections.push(current);
      current = { title: normaliseTitle(firstLine), content: [] };
      const rest = block.slice(firstLine.length).trim();
      if (rest) current.content.push(rest);
    } else if (current) {
      current.content.push(block);
    } else {
      current = { title: "Introduction", content: [block] };
    }
  }
  if (current && current.content.length > 0) sections.push(current);

  if (sections.length === 0) {
    return {
      unitTitle: "Study material",
      topics: [{ title: "Full document", content: text.slice(0, 12_000), summary: "" }],
    };
  }

  const topics = sections.map((section) => {
    const content = section.content.join("\n\n").trim();
    return {
      title: section.title.slice(0, 120),
      content: content.slice(0, 12_000),
      summary: firstSentences(content, 2),
    };
  });

  return { unitTitle: "Study material", topics };
}

function normaliseTitle(line: string): string {
  const numbered = line.match(NUMBERED);
  if (numbered) {
    const label = numbered[2]?.trim();
    return label ? line.trim().slice(0, 120) : `Section ${numbered[1]}`;
  }
  return line
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 120);
}

export function firstSentences(text: string, count: number): string {
  const sentences = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]/g) ?? [];
  const picked = sentences.slice(0, count).join(" ").trim();
  return picked || text.slice(0, 200);
}

// --- Retrieval (RAG) -------------------------------------------------------

export type SourceChunk = { title: string; snippet: string };

export function buildChunks(
  materials: { name: string; extracted_text: string }[],
  question: string,
  maxChunks = 6,
): SourceChunk[] {
  const terms = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 3);

  const scored: { title: string; snippet: string; score: number }[] = [];

  for (const material of materials) {
    const text = material.extracted_text;
    if (!text) continue;
    const step = 1600;
    for (let i = 0; i < text.length; i += step - 240) {
      const chunk = text.slice(i, i + step);
      if (chunk.trim().length < 40) continue;
      const lower = chunk.toLowerCase();
      let score = 0;
      for (const term of terms) {
        let idx = lower.indexOf(term);
        let hits = 0;
        while (idx !== -1 && hits < 5) {
          hits++;
          idx = lower.indexOf(term, idx + term.length);
        }
        score += hits;
      }
      if (score > 0) scored.push({ title: material.name, snippet: chunk, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxChunks)
    .map(({ title, snippet }) => ({ title, snippet }));
}
