import { createClient } from "@/lib/supabase/server";
import { TellMeLogo } from "@/components/brand/tellme-logo";
import { InboxClient } from "@/components/inbox/inbox-client";
import { CopyLinkButton } from "@/components/copy-link-button";

export default async function Inbox() {
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser();
  const [{ data: profile }, { data: messages }] = await Promise.all([supabase.from("users").select("username").eq("id", user!.id).single(), supabase.from("messages").select("id,content,prompt_text,is_read,is_archived,created_at,metadata_hints").eq("recipient_id", user!.id).eq("is_archived", false).order("created_at", { ascending: false }).limit(20)]);
  return <><header className="flex items-center justify-between"><TellMeLogo /><span className="rounded-full bg-highlight/15 px-3 py-1 text-xs font-medium text-highlight">Boîte privée</span></header><section className="my-8 rounded-[1.75rem] border border-primary/25 bg-primary/10 p-5"><p className="font-display text-xl font-bold">Ton lien est prêt.</p><p className="mt-1 truncate text-sm text-text/70">tellme.app/{profile?.username}</p><CopyLinkButton username={profile?.username} /></section><h1 className="mb-4 font-display text-3xl font-bold">Messages</h1><InboxClient initialMessages={(messages ?? []) as never[]} userId={user!.id} /></>;
}
