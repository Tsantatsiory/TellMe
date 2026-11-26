import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export async function GET(request: Request) {
  const url = new URL(request.url); const code = url.searchParams.get("code");
  const redirectTo = new URL("/onboarding", url.origin);
  if (!code) return NextResponse.redirect(redirectTo);
  const store = await cookies();
  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: { getAll: () => store.getAll(), setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)) } });
  await supabase.auth.exchangeCodeForSession(code);
  return NextResponse.redirect(redirectTo);
}
