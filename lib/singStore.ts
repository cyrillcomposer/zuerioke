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
  // fetch reports every network failure as just "fetch failed"; the actual
  // reason (DNS, refused connection, TLS) is in err.cause.
  const parts: string[] = [];
  let current: unknown = err;
  for (let depth = 0; depth < 3 && current; depth++) {
    if (!(current instanceof Error)) {
      parts.push(String(current));
      break;
    }
    const code = (current as { code?: string }).code;
    parts.push(code ? `${current.message} [${code}]` : current.message);
    current = (current as { cause?: unknown }).cause;
  }
  const raw = parts.join(" ← ");
  const token = process.env.KV_REST_API_TOKEN;
  const safe = token ? raw.split(token).join("[redacted]") : raw;
  return safe.slice(0, 300);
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
