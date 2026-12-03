import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  generateTokenForUser,
  getAdminSession,
  getSessionCookieOptions,
  validateUserCredentials,
} from "@/lib/adminAuth";
import { createInMemoryRateLimiter, getTrustedClientIp } from "@/lib/netSafety";

const isLoginRateLimited = createInMemoryRateLimiter({
  maxRequests: 10,
  windowMs: 15 * 60 * 1000,
  maxEntries: 1000,
});

export async function GET() {
  const user = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(user),
    user: user || null,
  });
}

export async function POST(request: Request) {
  try {
    const ip = getTrustedClientIp(request.headers);
    if (isLoginRateLimited(ip)) {
      return NextResponse.json(
        { error: "Troppi tentativi di accesso. Riprova tra 15 minuti." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Richiesta JSON non valida." }, { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Payload non valido." }, { status: 400 });
    }

    const { username, password } = body as Record<string, unknown>;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password.trim()
    ) {
      return NextResponse.json(
        { error: "Inserisci username e password." },
        { status: 400 }
      );
    }

    const userProfile = validateUserCredentials(username, password);

    if (!userProfile) {
      return NextResponse.json(
        { error: "Credenziali non valide. Verifica username e password." },
        { status: 401 }
      );
    }

    const token = generateTokenForUser(userProfile.username);
    if (!token) {
      return NextResponse.json(
        { error: "Errore durante la generazione del token." },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const cookieConfig = getSessionCookieOptions(token);
    cookieStore.set(cookieConfig.name, cookieConfig.value, cookieConfig.options);

    return NextResponse.json({
      success: true,
      message: `Benvenuto, ${userProfile.displayName}!`,
      user: userProfile,
    });
  } catch {
    return NextResponse.json({ error: "Errore durante l'autenticazione" }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ success: true, message: "Disconnesso con successo." });
}
