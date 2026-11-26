import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let limiter: Ratelimit | undefined;

function getLimiter() {
  if (!limiter) {
    limiter = new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(5, "1 m"), prefix: "tellme:message" });
  }
  return limiter;
}

export async function limitMessage(senderHash: string, recipientId: string) {
  return getLimiter().limit(`${senderHash}:${recipientId}`);
}
