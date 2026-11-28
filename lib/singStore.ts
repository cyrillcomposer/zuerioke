import { Redis } from "@upstash/redis";

type RedisCredentials = { url: string; token: string };

/**
 * Vercel's Upstash integration names the variables KV_REST_API_URL /
 * KV_REST_API_TOKEN by default, but when a project already has an unprefixed
 * connection it forces a custom prefix (e.g. UPSTASH_REST_API_URL). Accept the
 * default names, the plain Upstash names, or any <PREFIX>_REST_API_URL pair.
 */
function findCredentials(): RedisCredentials | null {
  const env = process.env;
  if (env.KV_REST_API_URL && env.KV_REST_API_TOKEN) {
    return { url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN };
  }
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    return { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN };
  }
  const suffix = "_REST_API_URL";
  for (const key of Object.keys(env).sort()) {
    if (!key.endsWith(suffix)) continue;
    const prefix = key.slice(0, -suffix.length);
    const url = env[key];
    const token = env[`${prefix}_REST_API_TOKEN`];
    if (url && token) return { url, token };
  }
  return null;
}

const credentials = findCredentials();

const redis = new Redis({
  url: credentials?.url ?? "",
  token: credentials?.token ?? "",
});

export type SingTarget = { url: string; updatedAt: string };

/** False when no Upstash credentials are present in this environment. */
export function isStorageConfigured(): boolean {
  return credentials !== null;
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
  const token = credentials?.token;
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

/**
 * Upstash's free plan archives (and later deletes) a database that sees no
 * traffic for a while. A daily write from the Vercel cron in vercel.json keeps
 * it counted as active between events.
 */
export async function touchStorage(): Promise<string> {
  const at = new Date().toISOString();
  await redis.set("keepalive", at);
  return at;
}
