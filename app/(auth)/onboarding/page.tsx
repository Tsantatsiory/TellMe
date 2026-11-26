import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TellMeLogo } from "@/components/brand/tellme-logo";
import { OnboardingForm } from "@/components/auth/onboarding-form";

export default async function Onboarding() { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user?.email) redirect("/sign-in"); const { data: profile } = await supabase.from("users").select("id").eq("id", user.id).maybeSingle(); if (profile) redirect("/inbox"); return <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-7"><TellMeLogo /><section className="my-auto"><p className="font-display text-4xl font-bold">Ton lien commence ici.</p><p className="mt-3 text-text/70">Choisis un pseudo simple à partager.</p><OnboardingForm userId={user.id} email={user.email} /></section></main>; }
