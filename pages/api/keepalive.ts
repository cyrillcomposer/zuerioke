import type { NextApiRequest, NextApiResponse } from "next";
import { describeStorageError, isStorageConfigured, touchStorage } from "../../lib/singStore";

/**
 * Called once a day by the Vercel cron in vercel.json so the free-plan Upstash
 * database is never idle long enough to be archived. When CRON_SECRET is set,
 * Vercel sends it as a bearer token and other callers are rejected.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: "unauthorized" });
  }

  if (!isStorageConfigured()) {
    console.error("[keepalive] no Upstash credentials in this environment");
    return res.status(500).json({ error: "storage_not_configured" });
  }

  try {
    const at = await touchStorage();
    return res.status(200).json({ ok: true, at });
  } catch (err) {
    console.error("[keepalive] Redis write failed:", err);
    // Only expose details to the authenticated cron caller.
    return res
      .status(502)
      .json(secret ? { error: "storage_unavailable", detail: describeStorageError(err) } : { error: "storage_unavailable" });
  }
}
