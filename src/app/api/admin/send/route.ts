import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { sendLeadOutreach } from "@/lib/emailService";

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
      return NextResponse.json({ error: "Payload JSON non valido" }, { status: 400 });
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Payload non valido" }, { status: 400 });
    }

    const {
      slug,
      isFollowUp,
      stepNumber,
      customRecipient,
      customSubject,
      customBody,
      bypassBusinessHours,
    } = body as Record<string, unknown>;
    if (typeof slug !== "string" || !slug.trim()) {
      return NextResponse.json({ error: "Slug lead mancante" }, { status: 400 });
    }

    let parsedStep: 1 | 2 | 3 | 4 | undefined;
    if (stepNumber !== undefined && stepNumber !== null && stepNumber !== "") {
      const n = Number(stepNumber);
      if (n !== 1 && n !== 2 && n !== 3 && n !== 4) {
        return NextResponse.json({ error: "Step non valido (ammessi 1-4)." }, { status: 400 });
      }
      parsedStep = n;
    }

    const result = await sendLeadOutreach({
      slug: slug.trim(),
      isFollowUp: Boolean(isFollowUp),
      stepNumber: parsedStep,
      user,
      customRecipient: typeof customRecipient === "string" ? customRecipient : undefined,
      customSubject: typeof customSubject === "string" ? customSubject : undefined,
      customBody: typeof customBody === "string" ? customBody : undefined,
      bypassBusinessHoursCheck: Boolean(bypassBusinessHours),
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Errore durante l'invio dell'email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
