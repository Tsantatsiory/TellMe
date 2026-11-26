import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { requireServerEnv } from "@/lib/env";

export async function senderFingerprint() {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const userAgent = requestHeaders.get("user-agent") ?? "unknown";
  const { SENDER_HASH_SECRET } = requireServerEnv();
  return createHmac("sha256", SENDER_HASH_SECRET).update(`${ip}\n${userAgent}`).digest("hex");
}

export async function metadataHints() {
  const userAgent = (await headers()).get("user-agent") ?? "";
  return { device: /mobile|android|iphone/i.test(userAgent) ? "mobile" : "desktop", sentHourUtc: new Date().getUTCHours() };
}
