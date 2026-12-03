import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafePublicHost,
  assertSafePublicUrl,
  createInMemoryRateLimiter,
  getTrustedClientIp,
  isPrivateOrReservedIp,
} from "@/lib/netSafety";

test("isPrivateOrReservedIp detects private/loopback/link-local/reserved IPv4 and IPv6 addresses", () => {
  for (const blocked of [
    "127.0.0.1",
    "10.0.0.1",
    "172.16.0.1",
    "172.31.255.254",
    "192.168.1.10",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "::1",
    "::",
    "::ffff:127.0.0.1",
    "::ffff:169.254.169.254",
    "::ffff:7f00:0001",
    "fe80::1",
    "fc00::1",
    "fd12:3456:789a::1",
    "not-an-ip",
  ]) {
    assert.equal(isPrivateOrReservedIp(blocked), true, `Expected ${blocked} to be blocked`);
  }

  for (const allowed of ["8.8.8.8", "1.1.1.1", "93.184.216.34", "2606:4700:4700::1111"]) {
    assert.equal(isPrivateOrReservedIp(allowed), false, `Expected ${allowed} to be public`);
  }
});

test("assertSafePublicHost rejects schemes, localhost, private IPs, local domains and malformed hosts", async () => {
  for (const badHost of [
    "https://smtp.gmail.com",
    "http://smtp.gmail.com",
    "localhost",
    "sub.localhost",
    "127.0.0.1",
    "169.254.169.254",
    "::1",
    "[::1]",
    "foo.local",
    "db.internal",
    "bad host",
    "smtp.gmail.com:465",
    "",
  ]) {
    await assert.rejects(() => assertSafePublicHost(badHost), `Expected rejection for ${badHost}`);
  }
});

test("assertSafePublicUrl rejects non-http protocols, credentials and internal targets", async () => {
  for (const badUrl of [
    "ftp://example.com/file",
    "file:///etc/passwd",
    "http://user:pass@example.com/",
    "http://127.0.0.1:3000/api/admin/leads",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]:8080/",
    "http://localhost:4321/",
  ]) {
    await assert.rejects(() => assertSafePublicUrl(badUrl), `Expected rejection for ${badUrl}`);
  }
});

test("getTrustedClientIp prefers Vercel/proxy headers, takes first comma-separated IP and ignores spoofable x-forwarded-for", () => {
  const h1 = new Headers({
    "x-forwarded-for": "1.2.3.4",
    "x-vercel-forwarded-for": "198.51.100.10, 203.0.113.5",
    "x-real-ip": "198.51.100.99",
  });
  assert.equal(getTrustedClientIp(h1), "198.51.100.10");

  const h2 = new Headers({
    "x-forwarded-for": "1.2.3.4",
    "x-real-ip": "198.51.100.99, 10.0.0.1",
  });
  assert.equal(getTrustedClientIp(h2), "198.51.100.99");

  const h3 = new Headers({
    "x-forwarded-for": "1.2.3.4",
  });
  assert.equal(getTrustedClientIp(h3), "127.0.0.1");
});

test("createInMemoryRateLimiter enforces limits, resets after window and caps maxEntries", () => {
  const limit = createInMemoryRateLimiter({ maxRequests: 2, windowMs: 1000, maxEntries: 2 });
  assert.equal(limit("ip-1", 100), false);
  assert.equal(limit("ip-1", 200), false);
  assert.equal(limit("ip-1", 300), true);

  // Window reset
  assert.equal(limit("ip-1", 1200), false);

  // Capacity cap evicts oldest when full
  assert.equal(limit("ip-2", 1200), false);
  assert.equal(limit("ip-3", 1200), false);
  // ip-1 was evicted when ip-3 entered with maxEntries=2, so ip-1 gets a fresh bucket
  assert.equal(limit("ip-1", 1200), false);
});
