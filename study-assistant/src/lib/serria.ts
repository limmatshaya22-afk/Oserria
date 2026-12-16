import type { SourceChunk } from "@/lib/study";

type Message = { role: "student" | "ai"; content: string };

export async function askSerria(
  messages: Message[],
  context: SourceChunk[],
): Promise<{ reply: string }> {
  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/serria`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ messages: messages.slice(-12), context }),
    },
  );

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // non-JSON error body
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Serria could not answer right now (${response.status}).`;
    throw new Error(message);
  }

  const reply =
    payload && typeof payload === "object" && "reply" in payload
      ? String((payload as { reply: unknown }).reply)
      : "";
  if (!reply)
    throw new Error("Serria returned an empty response. Please try again.");
  return { reply };
}
