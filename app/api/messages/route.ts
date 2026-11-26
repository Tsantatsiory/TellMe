import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { limitMessage } from "@/lib/rate-limit";
import { metadataHints, senderFingerprint } from "@/lib/sender-fingerprint";
import { moderate } from "@/lib/moderation";
import { sanitizePlainText } from "@/lib/sanitize";
import { messageSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });

  const parsed = messageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Données invalides." }, { status: 422 });

  const admin = createAdminClient();
  const { data: profiles } = await admin.rpc("get_public_profile", { requested_username: parsed.data.username });
  const recipient = profiles?.[0];
  if (!recipient) return NextResponse.json({ error: "Ce profil n’existe pas." }, { status: 404 });

  const content = sanitizePlainText(parsed.data.content);
  const promptText = parsed.data.promptText ? sanitizePlainText(parsed.data.promptText) : null;
  const senderHash = await senderFingerprint();
  const [rate, blocked, decision] = await Promise.all([
    limitMessage(senderHash, recipient.id),
    admin.from("blocked_hashes").select("id").eq("recipient_id", recipient.id).eq("sender_hash", senderHash).maybeSingle(),
    moderate(content),
  ]);
  if (!rate.success) return NextResponse.json({ error: "Doucement — réessaie dans une minute." }, { status: 429, headers: { "Retry-After": String(Math.ceil((rate.reset - Date.now()) / 1000)) } });
  if (blocked.data || !decision.allowed) return NextResponse.json({ error: "Ce message ne peut pas être envoyé." }, { status: 422 });

  const { error } = await admin.from("messages").insert({ recipient_id: recipient.id, content, prompt_text: promptText, sender_hash: senderHash, metadata_hints: await metadataHints() });
  if (error) return NextResponse.json({ error: "Impossible d’envoyer le message." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
