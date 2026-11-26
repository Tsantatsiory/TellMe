import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PublicMessageForm } from "@/components/public-message-form";
import { TellMeLogo } from "@/components/brand/tellme-logo";

export default async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const [{ data: profiles }, { data: prompts }] = await Promise.all([
    supabase.rpc("get_public_profile", { requested_username: username }),
    supabase.from("prompts").select("text").eq("is_active", true).limit(30),
  ]);
  const profile = profiles?.[0];
  if (!profile) notFound();
  return <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-7"><TellMeLogo /><section className="my-auto py-10"><div className="mb-8 flex items-center gap-4"><div className="grid size-15 place-items-center rounded-2xl bg-linear-to-br from-primary to-accent font-display text-2xl font-bold">{profile.username[0]?.toUpperCase()}</div><div><p className="font-display text-2xl font-bold">@{profile.username}</p><p className="mt-1 flex items-center gap-1 text-sm text-text/70"><MessageCircle className="size-4" /> Dis-moi tout, anonymement.</p></div></div><PublicMessageForm username={profile.username} prompts={prompts?.map((item) => item.text) ?? []} /></section><p className="text-center text-xs text-text/45">TellMe ne crée jamais de faux messages.</p></main>;
}
