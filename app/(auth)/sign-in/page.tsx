import { TellMeLogo } from "@/components/brand/tellme-logo";
import { MagicLinkForm } from "@/components/auth/magic-link-form";

export default function SignIn() { return <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-7"><TellMeLogo /><div className="my-auto"><h1 className="font-display text-4xl font-bold">Crée ton espace.</h1><p className="mt-3 text-text/70">Un lien magique, aucun mot de passe à retenir.</p><MagicLinkForm /></div></main>; }
