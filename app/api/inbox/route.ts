import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { inboxCursorSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const input = inboxCursorSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!input.success) return NextResponse.json({ error: "Paramètres invalides." }, { status: 422 });
  let query = supabase.from("messages").select("id, prompt_text, content, is_read, is_archived, metadata_hints, created_at").eq("recipient_id", user.id).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(input.data.limit + 1);
  if (input.data.cursor) {
    const { data: cursor } = await supabase.from("messages").select("created_at,id").eq("id", input.data.cursor).maybeSingle();
    if (cursor) query = query.or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`);
  }
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Impossible de charger la boîte." }, { status: 500 });
  const items = data ?? [];
  return NextResponse.json({ messages: items.slice(0, input.data.limit), nextCursor: items.length > input.data.limit ? items[input.data.limit - 1]?.id : null });
}
