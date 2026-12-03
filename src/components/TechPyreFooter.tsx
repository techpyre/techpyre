import React from "react";
import { LeadConfig } from "@/types/lead";

interface TechPyreFooterProps {
  data: LeadConfig;
}

export default function TechPyreFooter({ data }: TechPyreFooterProps) {
  const { meta } = data;
  const currentYear = new Date().getFullYear();
  const phoneDigits = String(meta.phone || "").replace(/\D/g, "");
  const hasRealPhone = phoneDigits.length >= 8 && !/^(\+?39)?02?0{5,}$/.test(phoneDigits);

  return (
    <footer className="bg-stone-900 text-stone-400 py-10 border-t border-stone-800 text-xs font-sans">
      <div className="demo-container space-y-6">
        {/* Informazioni Istituzionali Azienda */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-stone-400">
          <div>
            <strong className="text-white font-semibold">{meta.companyName}</strong>
            <span className="mx-2 text-stone-600">·</span>
            <span>Operatività: {meta.city} e provincia</span>
            {meta.vatNumber && meta.vatNumber !== "Non trovata" && (
              <>
                <span className="mx-2 text-stone-600">·</span>
                <span>P.IVA {meta.vatNumber}</span>
              </>
            )}
          </div>
          {hasRealPhone && (
            <div className="text-stone-300">
              <span className="text-stone-400 mr-1.5">Recapito diretto:</span>
              <a
                href={`tel:${meta.phone.replace(/\s+/g, "")}`}
                className="font-mono font-medium text-stone-200 hover:text-white underline-offset-2 hover:underline"
              >
                {meta.phone}
              </a>
            </div>
          )}
        </div>

        {/* Riga Unica di Copyright e Firma Discreta TechPYRE Studio */}
        <div className="pt-6 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-stone-400">
          <div>
            © {currentYear} {meta.companyName}. Tutti i diritti riservati.
          </div>
          <div className="flex items-center gap-1.5 text-stone-400">
            <span>Infrastruttura Next.js, Server-Side &amp; CRM:</span>
            <a
              href="https://www.techpyre.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-300 hover:text-white transition-colors font-medium underline underline-offset-2"
            >
              TechPYRE Studio
            </a>
          </div>
        </div>
      </div>

      {/* Tag Nascosto per Attribuzione Ufficiale */}
      <div
        className="hidden"
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html: "<!-- TechPYRE Studio · Studio di Ingegneria ed Ecosistemi Digitali (https://www.techpyre.eu) -->",
        }}
      />
    </footer>
  );
}
