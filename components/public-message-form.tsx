"use client";

import { useMemo, useState } from "react";
import { Check, Dices, Send } from "lucide-react";

type Props = { username: string; prompts: string[] };

export function PublicMessageForm({ username, prompts }: Props) {
  const fallbackPrompts = useMemo(() => prompts.length ? prompts : ["Qu’aimerais-tu me dire ?"], [prompts]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const prompt = fallbackPrompts[promptIndex % fallbackPrompts.length];
  const rotatePrompt = () => { setPromptIndex((index) => (index + 1) % fallbackPrompts.length); navigator.vibrate?.(8); };
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setStatus("sending"); setError("");
    const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, content, promptText: prompt }) });
    if (!response.ok) { const data = await response.json().catch(() => ({})); setError(data.error ?? "Une erreur est survenue."); setStatus("error"); return; }
    setContent(""); setStatus("sent"); navigator.vibrate?.([12, 30, 12]);
  }
  if (status === "sent") return <div className="animate-pop rounded-[2rem] border border-white/8 bg-white/5 p-8 text-center"><div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary shadow-glow-primary"><Check /></div><h2 className="mt-5 font-display text-2xl font-bold">Message envoyé.</h2><p className="mt-2 text-text/70">Anonyme, réel, et prêt à être découvert.</p><button onClick={() => setStatus("idle")} className="mt-7 w-full rounded-2xl border border-white/10 font-display font-bold">Envoyer autre chose</button></div>;
  return <form onSubmit={submit} className="space-y-4"><div className="rounded-[2rem] border border-white/8 bg-white/5 p-5 shadow-2xl"><div className="flex items-start justify-between gap-3"><p className="font-display text-xl font-bold leading-tight">{prompt}</p><button type="button" aria-label="Changer de question" onClick={rotatePrompt} className="grid size-11 shrink-0 place-items-center rounded-xl bg-highlight text-bg transition hover:rotate-12"><Dices className="size-5" /></button></div><textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={300} required placeholder="Écris ce que tu penses vraiment…" className="mt-6 min-h-35 w-full resize-none bg-transparent text-[17px] leading-relaxed outline-none placeholder:text-text/45" /><div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3"><span className="text-xs text-text/45">Ton identité reste privée.</span><span className="text-xs tabular-nums text-text/45">{content.length}/300</span></div></div>{error && <p role="alert" className="rounded-xl bg-accent/15 px-4 py-3 text-sm text-text">{error}</p>}<button disabled={!content.trim() || status === "sending"} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-primary to-accent px-5 font-display font-bold shadow-glow-primary disabled:cursor-not-allowed disabled:opacity-50"><Send className="size-4" />{status === "sending" ? "Envoi…" : "Envoyer anonymement"}</button></form>;
}
