import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "TellMe — Dis-le moi anonymement", description: "Des messages sincères, sans faux bots." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
