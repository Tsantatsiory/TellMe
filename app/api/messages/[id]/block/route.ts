import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const { id } = await params;
  const { error } = await supabase.rpc("block_message", { message_id: id });
  if (error) return NextResponse.json({ error: "Blocage impossible." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
