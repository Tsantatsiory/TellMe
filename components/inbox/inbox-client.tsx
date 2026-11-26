"use client";

import { useEffect, useState } from "react";
import { Archive, Ban, Eye, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { formatRelativeDate } from "@/lib/utils";
import { StoryExport } from "@/components/story/story-export";

type Message = { id: string; content: string; prompt_text: string | null; is_read: boolean; is_archived: boolean; created_at: string; metadata_hints: { device?: string; localHour?: number } };
export function InboxClient({ initialMessages, userId }: { initialMessages: Message[]; userId: string }) {
  const [messages, setMessages] = useState(initialMessages);
  useEffect(() => { const supabase = createClient(); const channel = supabase.channel("inbox").on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `recipient_id=eq.${userId}` }, (payload) => setMessages((value) => [payload.new as Message, ...value])).subscribe(); return () => { supabase.removeChannel(channel); }; }, [userId]);
  async function block(id: string) { const response = await fetch(`/api/messages/${id}/block`, { method: "POST" }); if (response.ok) setMessages((value) => value.filter((message) => message.id !== id)); }
  return <div className="space-y-3">{messages.length === 0 ? <div className="rounded-[2rem] border border-dashed border-white/15 px-6 py-14 text-center"><Sparkles className="mx-auto size-7 text-highlight" /><p className="mt-4 font-display text-xl font-bold">Encore calme ici.</p><p className="mt-2 text-sm text-text/70">Partage ton lien pour recevoir tes premiers mots.</p></div> : messages.map((message) => <article key={message.id} className="animate-pop rounded-[1.6rem] border border-white/8 bg-white/5 p-5"><div className="flex justify-between gap-3 text-xs text-text/45"><span>{formatRelativeDate(message.created_at)}</span><span>{message.metadata_hints?.device === "mobile" ? "Mobile" : "Web"}</span></div>{message.prompt_text && <p className="mt-4 font-display text-sm font-bold text-highlight">{message.prompt_text}</p>}<p className="mt-2 text-[17px] leading-relaxed">{message.content}</p><div className="mt-5 flex gap-2 border-t border-white/8 pt-3"><button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary/15 text-sm font-medium text-text"><Eye className="size-4" />Lu</button><StoryExport question={message.prompt_text} answer={message.content} /><button onClick={() => block(message.id)} aria-label="Bloquer cet expéditeur" className="grid size-11 place-items-center rounded-xl bg-white/8 text-text/70"><Ban className="size-4" /></button></div></article>)}</div>;
}
