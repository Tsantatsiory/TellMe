"use client";

import { useRef, useState } from "react";
import { Download } from "lucide-react";

export function StoryExport({ question, answer }: { question?: string | null; answer: string }) {
  const node = useRef<HTMLDivElement>(null); const [busy, setBusy] = useState(false);
  async function download() {
    if (!node.current) return; setBusy(true);
    const { toPng } = await import("dom-to-image-more");
    const dataUrl = await toPng(node.current, { width: 1080, height: 1920, quality: 1, style: { transform: "scale(1)", transformOrigin: "top left" } });
    const link = document.createElement("a"); link.href = dataUrl; link.download = "tellme-story.png"; link.click(); setBusy(false);
  }
  return <><div ref={node} className="absolute -left-[9999px] top-0 flex h-[1920px] w-[1080px] flex-col bg-[#111118] p-20 text-[#F8FAFC]" style={{ backgroundImage: "radial-gradient(circle at 90% 8%, rgba(236,72,153,.45), transparent 34%), radial-gradient(circle at 8% 90%, rgba(124,58,237,.55), transparent 38%)" }}><p className="font-display text-6xl font-bold">TellMe</p><div className="my-auto rounded-[56px] border border-white/15 bg-white/10 p-16"><p className="font-display text-4xl font-bold text-[#FACC15]">{question || "Message anonyme"}</p><p className="mt-12 text-6xl font-medium leading-tight">{answer}</p></div><p className="font-display text-3xl text-white/70">Des mots réels. @tellme</p></div><button onClick={download} disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/8 px-3 text-sm font-medium disabled:opacity-50"><Download className="size-4" />{busy ? "Export…" : "Story"}</button></>;
}
