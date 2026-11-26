import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

export type SingTarget = { url: string; updatedAt: string };

/** False when the Upstash env vars aren't present in this Vercel environment. */
export function isStorageConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

/** Error text safe to show an authenticated admin: never echoes the token. */
export function describeStorageError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const token = process.env.KV_REST_API_TOKEN;
  const safe = token ? raw.split(token).join("[redacted]") : raw;
  return safe.slice(0, 200);
}

export async function getSingTarget(): Promise<SingTarget | null> {
  const data = await redis.hgetall<SingTarget>("sing");
  return data && data.url ? data : null;
}

export async function setSingTarget(url: string): Promise<SingTarget> {
  const updatedAt = new Date().toISOString();
  await redis.hset("sing", { url, updatedAt });
  return { url, updatedAt };
}
