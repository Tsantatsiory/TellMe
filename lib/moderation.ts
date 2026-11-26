const prohibitedTerms = ["kill yourself", "suicide-toi", "nude mineur", "doxx"];

export async function moderate(content: string) {
  if (prohibitedTerms.some((term) => content.toLowerCase().includes(term))) return { allowed: false, reason: "unsafe" };
  if (!process.env.OPENAI_API_KEY) return { allowed: true };
  const response = await fetch("https://api.openai.com/v1/moderations", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "omni-moderation-latest", input: content }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Moderation provider unavailable");
  const data = await response.json() as { results: Array<{ flagged: boolean }> };
  return { allowed: !data.results[0]?.flagged, reason: data.results[0]?.flagged ? "unsafe" : undefined };
}
