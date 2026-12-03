import dns from "dns/promises";
import net from "net";

export const STRICT_HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

function isPrivateOrReservedIPv4Bytes(a: number, b: number, c: number): boolean {
  return (
    a === 0 ||
    a === 10 ||
    (a === 100 && b >= 64 && b <= 127) ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

/**
 * Checks whether an IPv4 or IPv6 address belongs to a private, loopback,
 * link-local, multicast, or otherwise reserved range.
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase().replace(/^\[|\]$/g, "");
  const unmapped = clean.startsWith("::ffff:") ? clean.slice(7) : clean;

  if (net.isIPv4(unmapped)) {
    const [a, b, c] = unmapped.split(".").map(Number);
    return isPrivateOrReservedIPv4Bytes(a, b, c);
  }

  if (net.isIPv6(clean)) {
    const hexV4Match = clean.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexV4Match) {
      const hi = parseInt(hexV4Match[1], 16);
      const lo = parseInt(hexV4Match[2], 16);
      return isPrivateOrReservedIPv4Bytes((hi >> 8) & 0xff, hi & 0xff, (lo >> 8) & 0xff);
    }

    if (clean === "::" || clean === "::1" || clean.startsWith("::ffff:")) {
      return true;
    }

    const firstHextet = clean.split(":")[0];
    if (firstHextet) {
      const val = parseInt(firstHextet, 16);
      if (!Number.isNaN(val)) {
        // fc00::/7 (ULA), fe80::/10 (link-local), ff00::/8 (multicast)
        if ((val & 0xfe00) === 0xfc00) return true;
        if ((val & 0xffc0) === 0xfe80) return true;
        if ((val & 0xff00) === 0xff00) return true;
      }
    }
    return false;
  }

  return true;
}

/**
 * Validates that a host is a public FQDN (or public IP when allowed) and
 * resolves exclusively to non-reserved public IP addresses.
 */
export async function assertSafePublicHost(
  rawHost: string,
  options?: { allowPublicIp?: boolean }
): Promise<string> {
  if (typeof rawHost !== "string" || /[\s\x00-\x1F\x7F]/.test(rawHost)) {
    throw new Error("Host non valido");
  }

  const clean = rawHost.trim().toLowerCase().replace(/\.$/, "");
  if (!clean) {
    throw new Error("Host vuoto");
  }

  const bare = clean.replace(/^\[|\]$/g, "");
  if (net.isIP(bare) !== 0) {
    if (!options?.allowPublicIp) {
      throw new Error("Hostname FQDN pubblico richiesto");
    }
    if (isPrivateOrReservedIp(bare)) {
      throw new Error("IP privato o riservato bloccato");
    }
    return bare;
  }

  if (
    !STRICT_HOSTNAME_REGEX.test(clean) ||
    clean === "localhost" ||
    clean.endsWith(".localhost") ||
    clean.endsWith(".local") ||
    clean.endsWith(".internal") ||
    clean.endsWith(".home.arpa")
  ) {
    throw new Error("Hostname non valido o riservato");
  }

  const records = await dns.lookup(clean, { all: true });
  if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error("Risoluzione DNS verso IP privato o riservato bloccata");
  }

  return clean;
}

/**
 * Validates an HTTP/HTTPS URL against SSRF rules (no credentials, public host/IP).
 */
export async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  const u = new URL(rawUrl);
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new Error("Protocollo URL non consentito");
  }
  if (u.username || u.password) {
    throw new Error("Credenziali nell'URL non consentite");
  }
  await assertSafePublicHost(u.hostname, { allowPublicIp: true });
  return u;
}

/**
 * Fetches a public URL while validating every redirect hop against SSRF
 * and enforcing a strict maximum response body size.
 */
export async function safePublicFetch(
  rawUrl: string,
  init: RequestInit & { maxBytes?: number; maxRedirects?: number } = {}
): Promise<{ res: Response; bodyBuffer: Buffer; finalUrl: string }> {
  const { maxBytes = 4 * 1024 * 1024, maxRedirects = 4, ...fetchInit } = init;
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    await assertSafePublicUrl(currentUrl);
    const res = await fetch(currentUrl, { ...fetchInit, redirect: "manual" });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      res.body?.cancel().catch(() => {});
      if (!location) {
        throw new Error("Redirect privo di Location");
      }
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }

    const contentLength = Number(res.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      res.body?.cancel().catch(() => {});
      throw new Error("Risposta troppo grande");
    }

    const chunks: Buffer[] = [];
    let total = 0;
    if (res.body) {
      const reader = res.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value) continue;
          total += value.byteLength;
          if (total > maxBytes) {
            await reader.cancel().catch(() => {});
            throw new Error("Dimensione massima risposta superata");
          }
          chunks.push(Buffer.from(value));
        }
      } finally {
        reader.releaseLock();
      }
    }

    return { res, bodyBuffer: Buffer.concat(chunks), finalUrl: currentUrl };
  }

  throw new Error("Troppi redirect");
}

/**
 * Extracts client IP exclusively from Vercel/proxy-verified headers, ignoring spoofable x-forwarded-for.
 */
export function getTrustedClientIp(headers: Headers): string {
  const vercelForwarded = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelForwarded && net.isIP(vercelForwarded) !== 0) {
    return vercelForwarded;
  }

  const realIp = headers.get("x-real-ip")?.split(",")[0]?.trim();
  if (realIp && net.isIP(realIp) !== 0) {
    return realIp;
  }

  return "127.0.0.1";
}

/**
 * Best-effort per-isolate in-memory rate limiter with expired-entry pruning and strict capacity cap.
 */
export function createInMemoryRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxEntries?: number;
}): (key: string, now?: number) => boolean {
  const { maxRequests, windowMs, maxEntries = 1000 } = options;
  const buckets = new Map<string, { count: number; expiresAt: number }>();

  return (key: string, now = Date.now()): boolean => {
    const current = buckets.get(key);
    if (current && now <= current.expiresAt) {
      if (current.count >= maxRequests) {
        return true;
      }
      current.count += 1;
      return false;
    }

    if (current) {
      buckets.delete(key);
    }

    if (buckets.size >= maxEntries) {
      for (const [k, v] of buckets.entries()) {
        if (now > v.expiresAt) {
          buckets.delete(k);
        }
      }
      while (buckets.size >= maxEntries) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey === undefined) break;
        buckets.delete(oldestKey);
      }
    }

    buckets.set(key, { count: 1, expiresAt: now + windowMs });
    return false;
  };
}
