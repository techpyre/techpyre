import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { loadLeadConfig } from "@/lib/leadsStorage";
import { createInMemoryRateLimiter, getTrustedClientIp } from "@/lib/netSafety";
import { isValidLeadSlug, recordDemoVisit, getAllVisits } from "@/lib/visitsStorage";

const isTrackRateLimited = createInMemoryRateLimiter({
  maxRequests: 40,
  windowMs: 10 * 60 * 1000,
  maxEntries: 2000,
});

function isAutomatedOrInternalAudit(userAgent: string): boolean {
  const ua = (userAgent || "").toLowerCase();
  return /techpyreaudit|headless|antigravity|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|bot|crawler|spider/i.test(
    ua
  );
}

export async function POST(req: NextRequest) {
  try {
    const ip = getTrustedClientIp(req.headers);
    if (isTrackRateLimited(ip)) {
      return NextResponse.json({ error: "Troppe richieste" }, { status: 429 });
    }

    let parsed: unknown;
    try {
      parsed = await req.json();
    } catch {
      return NextResponse.json({ error: "Payload JSON non valido" }, { status: 400 });
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Payload non valido" }, { status: 400 });
    }

    const body = parsed as Record<string, unknown>;
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";

    if (!isValidLeadSlug(rawSlug) || !loadLeadConfig(rawSlug)) {
      return NextResponse.json({ error: "Slug non valido o mancante" }, { status: 400 });
    }

    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
    if (isAutomatedOrInternalAudit(userAgent)) {
      return NextResponse.json({
        success: true,
        slug: rawSlug,
        ignoredInternalAudit: true,
      });
    }

    const companyName = typeof body.companyName === "string" ? body.companyName.slice(0, 140) : rawSlug;
    const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 300) : undefined;
    const screenWidth =
      typeof body.screenWidth === "number" &&
      Number.isFinite(body.screenWidth) &&
      body.screenWidth > 0 &&
      body.screenWidth < 20000
        ? Math.round(body.screenWidth)
        : undefined;
    const screenHeight =
      typeof body.screenHeight === "number" &&
      Number.isFinite(body.screenHeight) &&
      body.screenHeight > 0 &&
      body.screenHeight < 20000
        ? Math.round(body.screenHeight)
        : undefined;
    const eventType = typeof body.eventType === "string" ? body.eventType.slice(0, 48) : undefined;
    const isFirstVisit = Boolean(body.isFirstVisit);

    const { visitRecord, newVisit } = recordDemoVisit({
      slug: rawSlug,
      companyName,
      referrer,
      screenWidth,
      screenHeight,
      userAgent,
      ip,
      isFirstVisit,
      eventType,
    });

    return NextResponse.json({
      success: true,
      slug: rawSlug,
      totalVisits: visitRecord.totalVisits,
      visitId: newVisit.id,
      timestamp: newVisit.timestamp,
    });
  } catch {
    return NextResponse.json({ error: "Errore tracking" }, { status: 500 });
  }
}

export async function GET() {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Accesso non autorizzato" }, { status: 401 });
  }

  try {
    const visits = getAllVisits();
    return NextResponse.json({
      success: true,
      visits,
    });
  } catch {
    return NextResponse.json({ error: "Errore lettura visite" }, { status: 500 });
  }
}
