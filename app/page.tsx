import Link from "next/link";
import { TellMeLogo } from "@/components/brand/tellme-logo";

export default function Home() {
  return <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-7"><TellMeLogo /><div className="my-auto"><p className="font-display text-5xl font-bold leading-[.94]">Les messages les plus sincères sont parfois anonymes.</p><p className="mt-5 max-w-sm text-text/70">TellMe rend les conversations anonymes plus humaines — sans messages inventés.</p><Link className="mt-8 flex items-center justify-center rounded-2xl bg-primary px-5 font-display font-bold shadow-glow-primary transition hover:brightness-110" href="/sign-in">Créer mon lien</Link></div><p className="text-sm text-text/45">Des mots réels. Des règles claires.</p></main>;
}
