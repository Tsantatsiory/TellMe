import { cn } from "@/lib/utils";

export function TellMeLogo({ className }: { className?: string }) {
  return <div className={cn("inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight", className)}>
    <svg viewBox="0 0 40 40" aria-hidden="true" className="size-9 drop-shadow-[0_0_12px_rgba(124,58,237,.65)]">
      <path d="M8 8.5C8 5.46 10.46 3 13.5 3h13C29.54 3 32 5.46 32 8.5v13C32 24.54 29.54 27 26.5 27H20l-6.8 7V27h-.7C10.01 27 8 24.54 8 21.5z" fill="#7C3AED" stroke="#F8FAFC" strokeWidth="2.25" strokeLinejoin="round"/>
      <path d="m21.5 9.5-5 8h4l-2 7 5.5-8.5h-4z" fill="#FACC15" stroke="#F8FAFC" strokeWidth="1.2" strokeLinejoin="round"/>
    </svg>
    <span>TellMe</span>
  </div>;
}
