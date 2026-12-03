import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getAdminSession } from "@/lib/adminAuth";
import { assertSafePublicHost } from "@/lib/netSafety";
import { getUserSmtp, saveUserSmtp, UserSmtpConfig } from "@/lib/userSmtpStorage";

const ALLOWED_SMTP_PORTS = new Set([25, 465, 587, 2525]);

export async function GET() {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Accesso non autorizzato" }, { status: 401 });
  }

  const userSmtp = getUserSmtp(user.username);

  const globalHost = process.env.OUTBOUND_SMTP_HOST || process.env.SMTP_HOST || "";
  const globalUser = process.env.OUTBOUND_SMTP_USER || process.env.SMTP_USER || "";

  const isConfigured = Boolean(
    (userSmtp && userSmtp.smtpHost && userSmtp.smtpUser && userSmtp.smtpPass) ||
      (user.role !== "special" && globalHost && globalUser)
  );

  return NextResponse.json({
    user,
    smtpConfigured: isConfigured,
    smtpDetails: userSmtp
      ? {
          smtpHost: userSmtp.smtpHost,
          smtpPort: userSmtp.smtpPort,
          smtpUser: userSmtp.smtpUser,
          senderName: userSmtp.senderName || user.displayName,
          senderEmail: userSmtp.senderEmail || userSmtp.smtpUser,
          updatedAt: userSmtp.updatedAt,
        }
      : user.role === "special"
      ? {
          smtpHost: "",
          smtpPort: 465,
          smtpUser: "",
          senderName: user.displayName,
          senderEmail: "",
        }
      : {
          smtpHost: globalHost ? "Server TechPyre Predefinito" : "",
          smtpPort: 465,
          smtpUser: user.defaultEmail || globalUser,
          senderName: user.displayName,
          senderEmail: user.defaultEmail || globalUser,
        },
  });
}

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

    const {
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      senderName,
      senderEmail,
      testOnly,
    } = body as Record<string, unknown>;

    if (
      typeof smtpHost !== "string" ||
      !smtpHost.trim() ||
      typeof smtpUser !== "string" ||
      !smtpUser.trim() ||
      typeof smtpPass !== "string" ||
      !smtpPass.trim()
    ) {
      return NextResponse.json(
        { error: "Compila tutti i campi obbligatori: Server Host, Utente/Email e Password." },
        { status: 400 }
      );
    }

    const portNum = Number(smtpPort ?? 465);
    if (!Number.isInteger(portNum) || !ALLOWED_SMTP_PORTS.has(portNum)) {
      return NextResponse.json(
        { error: "Porta SMTP non valida (porte consentite: 25, 465, 587, 2525)." },
        { status: 400 }
      );
    }

    let cleanHost: string;
    try {
      cleanHost = await assertSafePublicHost(smtpHost);
    } catch {
      return NextResponse.json(
        { error: "Host SMTP non valido o non consentito." },
        { status: 400 }
      );
    }

    const cleanSmtpUser = smtpUser.replace(/[\r\n]+/g, "").trim();
    const cleanSmtpPass = smtpPass.trim();

    // Test di connessione con nodemailer
    const transporter = nodemailer.createTransport({
      host: cleanHost,
      port: portNum,
      secure: portNum === 465,
      auth: {
        user: cleanSmtpUser,
        pass: cleanSmtpPass,
      },
      connectionTimeout: 8000,
    });

    try {
      await transporter.verify();
    } catch (testErr: unknown) {
      console.error("[Admin Profile SMTP verify failed]", testErr);
      return NextResponse.json(
        {
          error:
            'Verifica connessione SMTP fallita. Controlla host, porta e credenziali (se usi Gmail, usa una "Password per le app" e non la password del tuo account Google).',
        },
        { status: 400 }
      );
    }

    if (testOnly) {
      return NextResponse.json({
        success: true,
        message: "Connessione SMTP verificata con successo!",
      });
    }

    const cleanHeader = (val: unknown, fallback: string) =>
      (typeof val === "string" && val.trim() ? val : fallback).replace(/[\r\n]+/g, " ").trim();
    const cleanSenderEmail = cleanHeader(senderEmail, cleanSmtpUser);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanSenderEmail)) {
      return NextResponse.json(
        { error: "Indirizzo mittente/Reply-To non valido." },
        { status: 400 }
      );
    }

    const configToSave: UserSmtpConfig = {
      smtpHost: cleanHost,
      smtpPort: portNum,
      smtpUser: cleanSmtpUser,
      smtpPass: cleanSmtpPass,
      senderName: cleanHeader(senderName, user.displayName),
      senderEmail: cleanSenderEmail,
    };

    const saved = saveUserSmtp(user.username, configToSave);
    if (!saved) {
      return NextResponse.json(
        { error: "Impossibile salvare la configurazione SMTP sul server." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Credenziali email salvate e verificate con successo!",
      smtpDetails: {
        smtpHost: configToSave.smtpHost,
        smtpPort: configToSave.smtpPort,
        smtpUser: configToSave.smtpUser,
        senderName: configToSave.senderName,
        senderEmail: configToSave.senderEmail,
      },
    });
  } catch {
    return NextResponse.json({ error: "Errore durante il salvataggio" }, { status: 500 });
  }
}
