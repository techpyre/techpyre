import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { scoutBusinessesViaHttp } from "@/lib/scoutService";

export async function POST(request: Request) {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Accesso non autorizzato" }, { status: 401 });
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Payload JSON non valido." }, { status: 400 });
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Payload non valido." }, { status: 400 });
    }

    const { keyword, maxLeads } = body as Record<string, unknown>;
    if (typeof keyword !== "string" || !keyword.trim()) {
      return NextResponse.json(
        { error: "Specifica una parola chiave o nicchia da cercare (es. 'infissi torino' o 'dentista verona')." },
        { status: 400 }
      );
    }

    const parsedMax = Number(maxLeads ?? 5);
    const count = Number.isFinite(parsedMax) ? Math.min(Math.max(Math.trunc(parsedMax), 1), 10) : 5;
    const result = await scoutBusinessesViaHttp({
      keyword: keyword.trim(),
      maxLeads: count,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Errore durante lo scouting";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
