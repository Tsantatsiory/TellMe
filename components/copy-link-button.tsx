"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLinkButton({ username }: { username?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() { if (!username) return; await navigator.clipboard.writeText(`${window.location.origin}/${username}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }
  return <button onClick={copy} disabled={!username} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary font-display font-bold disabled:opacity-50">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Lien copié" : "Copier mon lien"}</button>;
}
