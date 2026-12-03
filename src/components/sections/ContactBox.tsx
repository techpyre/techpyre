"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteContent } from "@/config/siteContent";
import { ContactPayload, ContactApiResponse } from "@/types/content";
import {
  ArrowRightIcon,
  WhatsAppIcon,
  MailIcon,
  GitHubIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
} from "@/components/ui/Icons";
import PrivacyModal from "@/components/ui/PrivacyModal";
import { consumeContactPrefill } from "@/lib/contactPrefill";


/**
 * BOX DI CONTATTO ISTITUZIONALE & MODULO DI RICHIESTA B2B
 * - Riceve eventi custom per pre-selezionare il servizio da listino/simulatore
 * - Validazione front-end client-side immediata con messaggi d'errore chiari
 * - Invia i dati alla route API (/api/contact) collegata ad Aruba SMTP
 * - Input con dimensione minima di 16px (text-base sm:text-sm) per impedire
 *   lo zoom automatico sgradevole su iOS Safari
 * - Consenso informato GDPR con modale informativa privacy integrata
 * - Form chiuso di default per ridurre il carico visivo, espandibile su richiesta
 */
export default function ContactBox() {
  const { contact, services, brand } = siteContent;

  const [formData, setFormData] = useState<ContactPayload>({
    name: "",
    company: "",
    contact: "",
    service: services.items[0]?.name || "Infrastrutture Web & Architetture di Conversione",
    message: "",
  });

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isMobileFormOpen, setIsMobileFormOpen] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    const handleSelectService = (event: Event) => {
      const customEvent = event as CustomEvent<{ serviceTitle: string }>;
      if (customEvent.detail && customEvent.detail.serviceTitle) {
        setFormData((prev) => ({ ...prev, service: customEvent.detail.serviceTitle }));
        setIsMobileFormOpen(true);
      }
    };

    const handleSelectWithDetails = (event: Event) => {
      const customEvent = event as CustomEvent<{ serviceTitle: string; prefilledMessage: string }>;
      if (customEvent.detail) {
        setFormData((prev) => ({
          ...prev,
          service: customEvent.detail.serviceTitle,
          message: customEvent.detail.prefilledMessage,
        }));
        setIsMobileFormOpen(true);
      }
    };

    window.addEventListener("techpyre:select-service", handleSelectService);
    window.addEventListener(
      "techpyre:select-service-with-details",
      handleSelectWithDetails
    );

    return () => {
      window.removeEventListener("techpyre:select-service", handleSelectService);
      window.removeEventListener(
        "techpyre:select-service-with-details",
        handleSelectWithDetails
      );
    };
  }, []);

  // Precompilato proveniente da un'altra pagina (Servizi, Simulatore, Progetti) via sessionStorage
  useEffect(() => {
    const prefill = consumeContactPrefill();
    if (!prefill) return;
    // Applicato dopo il mount (sessionStorage esiste solo sul client)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormData((prev) => ({
      ...prev,
      service: prefill.serviceTitle,
      message: prefill.prefilledMessage ?? prev.message,
    }));
    setIsMobileFormOpen(true);
    const timer = window.setTimeout(() => {
      document.getElementById("contatto")?.scrollIntoView({ behavior: "smooth" });
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const openOnHash = () => {
      if (window.location.hash === "#contatto") {
        setIsMobileFormOpen(true);
      }
    };
    const rafId = window.requestAnimationFrame(openOnHash);
    window.addEventListener("hashchange", openOnHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", openOnHash);
    };
  }, []);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = "Inserisci nome e cognome (minimo 2 caratteri).";
    }
    if (!formData.contact.trim() || formData.contact.trim().length < 5) {
      errors.contact = "Inserisci un recapito valido (email aziendale o telefono).";
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errors.message = "Fornisci una descrizione minima di 10 caratteri per la richiesta.";
    }
    if (!gdprAccepted) {
      errors.gdpr = "È necessario confermare l'accettazione della Privacy Policy per inviare la richiesta.";
    }
    setValidationErrors(errors);
    const firstErrorKey = Object.keys(errors)[0];
    if (firstErrorKey) {
      const targetId = firstErrorKey === "gdpr" ? "gdpr-consent" : firstErrorKey;
      document.getElementById(targetId)?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    if (!validate()) return;

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, website: honeypot }),
      });

      const data: ContactApiResponse = await response.json();

      if (response.ok && data.success) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage(data.message || contact.feedback.errorMessage);
        if (data.errors) {
          setValidationErrors(data.errors);
        }
      }
    } catch (err) {
      console.error(`[${brand.name} Contact Form Error]:`, err);
      setStatus("error");
      setErrorMessage(contact.feedback.errorMessage);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      company: "",
      contact: "",
      service: services.items[0]?.name || "",
      message: "",
    });
    setValidationErrors({});
    setStatus("idle");
    setErrorMessage("");
    setGdprAccepted(false);
    setIsMobileFormOpen(false);
  };


  return (
    <section id="contatto" className="py-12 sm:py-16 md:py-24 bg-[#F8F7F4] relative border-t border-[#E8E2D5]">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
        {/* Intestazione */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl space-y-1.5 pb-6 sm:pb-8"
        >
          <div className="text-[10px] sm:text-[11px] font-sans font-bold text-[#8F6707] uppercase tracking-widest">
            {contact.eyebrow}
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#14181F] font-normal tracking-tight leading-[1.14]">
            {contact.title}
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-[#5A6270] leading-relaxed font-sans">
            {contact.subtitle}
          </p>
        </motion.div>

        {/* Griglia Contatto: Canali & Modulo perfettamente allineati su desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Canali Diretti (Colonna Sinistra) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 bg-white rounded-sm border border-[#E8E2D5] shadow-xs flex flex-col justify-between overflow-hidden h-full"
          >
            {/* Header del Box Allineato al Modulo Desktop */}
            <div className="p-5 sm:p-6 lg:p-7 pb-4 border-b border-[#E8E2D5] space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#8F6707]">
                REPERIBILITÀ DIRETTA
              </div>
              <h3 className="font-serif text-xl sm:text-2xl text-[#0B1E36] font-semibold">
                Canali Diretti dello Studio
              </h3>
              <p className="text-xs text-[#5A6270]">
                Nessun intermediario: risposta diretta dalla direzione tecnica
              </p>
            </div>

            <div className="p-5 sm:p-6 lg:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="p-3.5 rounded-sm bg-[#F8F7F4]/80 border border-[#E8E2D5] space-y-1 hover:border-[#8F6707] transition-colors">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6270] flex items-center gap-1.5">
                    <MailIcon className="w-3.5 h-3.5 text-[#8F6707]" />
                    <span>Email Diretta</span>
                  </div>
                  <a
                    href={`mailto:${siteContent.brand.contactEmail}`}
                    className="font-serif text-base sm:text-lg text-[#0B1E36] hover:text-[#8F6707] transition-colors font-semibold block break-all"
                  >
                    {siteContent.brand.contactEmail}
                  </a>
                  <div className="text-[11px] text-[#8F6707] font-medium font-sans">
                    Riscontro garantito entro la giornata lavorativa
                  </div>
                </div>

                {siteContent.brand.phone && (
                  <div className="p-3.5 rounded-sm bg-[#25D366]/5 border border-[#25D366]/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0d6938] flex items-center gap-1.5">
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#128044]" />
                        <span>WhatsApp & Telefono</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#0d6938] bg-[#25D366]/15 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#128044] animate-pulse" />
                        Canale Rapido
                      </span>
                    </div>

                    <div className="font-serif text-base sm:text-lg text-[#0B1E36] font-bold">
                      {siteContent.brand.phone}
                    </div>

                    <p className="text-[11px] text-[#5A6270]">
                      Per quesiti immediati o note operative sul progetto.
                    </p>

                    <a
                      href={`https://wa.me/${siteContent.brand.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-3 rounded-sm bg-[#128044] hover:bg-[#0E6B38] active:scale-[0.99] text-white font-sans text-xs font-bold shadow-xs flex items-center justify-between transition-colors group/wa cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] focus-visible:ring-offset-2"
                    >
                      <span className="inline-flex items-center gap-2">
                        <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                        <span>Avvia conversazione WhatsApp</span>
                      </span>
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover/wa:translate-x-1 shrink-0" />
                    </a>
                  </div>
                )}

                {/* 03: Repository GitHub */}
                <div className="p-3.5 rounded-sm bg-[#F8F7F4]/80 border border-[#E8E2D5] space-y-1 hover:border-[#0B1E36] transition-colors">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6270] flex items-center gap-1.5">
                    <GitHubIcon className="w-3.5 h-3.5 text-[#0B1E36]" />
                    <span>Architetture Reference & GitHub</span>
                  </div>
                  <a
                    href="https://github.com/techpyre"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-serif text-base sm:text-lg text-[#0B1E36] hover:text-[#8F6707] transition-colors inline-flex items-center gap-1.5 font-semibold group/gh"
                  >
                    <span>github.com/techpyre</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#5A6270] group-hover/gh:text-[#8F6707] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                  <div className="text-[11px] text-[#5A6270] font-sans">
                    Codice sorgente aperto e architetture dimostrative
                  </div>
                </div>

                {/* 04: Orari & Reperibilità */}
                <div className="p-3.5 rounded-sm bg-[#F8F7F4]/80 border border-[#E8E2D5] space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6270]">
                    Orari di Reperibilità
                  </div>
                  <div className="font-serif text-base text-[#0B1E36] font-semibold">
                    Lun - Ven · 08:30 - 19:30
                  </div>
                  <div className="text-[11px] text-[#5A6270] font-sans">
                    Fuso orario di Roma · Sede in Italia · Operatività nazionale
                  </div>
                </div>
              </div>

              {/* Riquadri Rassicuranti B2B a Fondo Scheda (Bilanciamento Visivo) */}
              <div className="space-y-2 pt-2 border-t border-[#E8E2D5]">
                <div className="p-3 rounded-sm bg-[#0B1E36]/5 border border-[#0B1E36]/10 flex items-start gap-2.5 text-xs text-[#0B1E36]">
                  <span className="text-[#8F6707] font-bold shrink-0 mt-0.5" aria-hidden="true">▪</span>
                  <span>
                    <strong>Sistemi già attivi?</strong> Integriamo tracciamenti e portali sui tuoi gestionali o CRM attuali senza fermare il lavoro.
                  </span>
                </div>

                <div className="p-3 rounded-sm bg-[#B8860B]/5 border border-[#B8860B]/20 flex items-start gap-2.5 text-xs text-[#0B1E36]">
                  <span className="text-[#8F6707] font-bold shrink-0 mt-0.5" aria-hidden="true">▪</span>
                  <span>
                    <strong>Zero intermediari:</strong> Parli direttamente con chi progetta il sistema e segue l&apos;intero sviluppo.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Modulo di Contatto Email Unificato & Omogeneo */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-7 bg-white rounded-sm border border-[#E8E2D5] shadow-xs overflow-hidden h-full flex flex-col justify-between transition-all duration-300"
          >
            {/* Header del Modulo su Mobile: Singola riga interattiva perfettamente integrata nella scheda */}
            <button
              type="button"
              onClick={() => setIsMobileFormOpen(!isMobileFormOpen)}
              className="w-full p-4 lg:hidden flex items-center justify-between text-left cursor-pointer transition-colors hover:bg-[#F8F7F4]/60 select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B1E36]"
              aria-expanded={isMobileFormOpen}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xs bg-[#B8860B]/10 flex items-center justify-center text-[#8F6707] shrink-0 group-hover:bg-[#B8860B]/15 transition-colors">
                  <MailIcon className="w-4 h-4 text-[#8F6707]" />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#8F6707] leading-none mb-1">
                    Diagnosi Architetturale
                  </div>
                  <div className="font-serif text-base font-semibold text-[#0B1E36] leading-none">
                    Richiedi valutazione tecnica
                  </div>
                </div>
              </div>
              <div className="w-7 h-7 rounded-xs bg-[#F8F7F4] border border-[#E8E2D5] flex items-center justify-center text-[#5A6270] shrink-0 ml-2 group-hover:border-[#0B1E36] transition-colors">
                <ChevronDownIcon
                  className={`w-4 h-4 text-[#5A6270] transition-transform duration-300 ${
                    isMobileFormOpen ? "rotate-180 text-[#8F6707]" : ""
                  }`}
                />
              </div>
            </button>

            {/* Header Istituzionale del Modulo su Desktop */}
            <div className="hidden lg:block p-5 sm:p-7 lg:p-8 pb-4 border-b border-[#E8E2D5] space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#8F6707]">
                RICHIESTA DIRETTA · SESSIONE DI DIAGNOSI
              </div>
              <h3 className="font-serif text-xl sm:text-2xl text-[#0B1E36] font-semibold">
                Scrivi allo Studio
              </h3>
              <p className="text-xs text-[#5A6270]">
                Riscontro garantito entro la giornata lavorativa direttamente dalla direzione tecnica.
              </p>
            </div>

            {/* Corpo del Modulo (visibile sempre su desktop, espandibile al tocco su mobile) */}
            <div
              className={`p-5 sm:p-7 lg:p-8 flex-1 flex flex-col justify-between ${
                isMobileFormOpen ? "block border-t border-[#E8E2D5] lg:border-t-0" : "hidden lg:flex"
              } lg:pt-5`}
            >

              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4 text-left py-4"
                  >
                    <div className="w-10 h-10 rounded-sm bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 text-lg font-bold">
                      ✓
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-serif text-xl sm:text-2xl text-[#0B1E36] font-semibold">
                        {contact.feedback.successTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A6270] leading-relaxed font-sans">
                        {contact.feedback.successMessage}
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="py-2.5 px-4 rounded-sm bg-[#0B1E36] text-white text-xs font-semibold hover:bg-[#003366] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] focus-visible:ring-offset-2"
                      >
                        {contact.feedback.successReset}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    {status === "error" && (
                      <div role="alert" className="p-3 rounded-sm bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                        <div className="font-bold">{contact.feedback.errorTitle}</div>
                        <div>{errorMessage}</div>
                      </div>
                    )}


                  {/* Honeypot anti-bot nascosto */}
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Nome e Cognome */}
                  <div className="space-y-1">
                    <label
                      htmlFor="name"
                      className="block text-xs font-sans font-bold uppercase tracking-wider text-[#0B1E36]"
                    >
                      {contact.formLabels.name} *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      autoComplete="name"
                      spellCheck={false}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={contact.formLabels.namePlaceholder}
                      aria-invalid={Boolean(validationErrors.name)}
                      aria-describedby={validationErrors.name ? "name-error" : undefined}
                      className={`w-full px-3.5 py-2.5 rounded-sm border bg-[#F8F7F4]/40 text-[#14181F] text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] transition-[border-color,background-color,box-shadow] ${
                        validationErrors.name ? "border-rose-400 bg-rose-50/20" : "border-[#E8E2D5]"
                      }`}
                      required
                    />
                    {validationErrors.name && (
                      <p id="name-error" className="text-[11px] text-rose-700 font-medium">{validationErrors.name}</p>
                    )}
                  </div>

                  {/* Ragione Sociale & Contatto Diretto */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label
                        htmlFor="company"
                        className="block text-xs font-sans font-bold uppercase tracking-wider text-[#0B1E36]"
                      >
                        {contact.formLabels.company}
                      </label>
                      <input
                        type="text"
                        id="company"
                        name="company"
                        autoComplete="organization"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder={contact.formLabels.companyPlaceholder}
                        aria-invalid={Boolean(validationErrors.company)}
                        aria-describedby={validationErrors.company ? "company-error" : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-sm border bg-[#F8F7F4]/40 text-[#14181F] text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] transition-[border-color,background-color,box-shadow] ${
                          validationErrors.company ? "border-rose-400 bg-rose-50/20" : "border-[#E8E2D5]"
                        }`}
                      />
                      {validationErrors.company && (
                        <p id="company-error" className="text-[11px] text-rose-700 font-medium">{validationErrors.company}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="contact"
                        className="block text-xs font-sans font-bold uppercase tracking-wider text-[#0B1E36]"
                      >
                        {contact.formLabels.contact} *
                      </label>
                      <input
                        type="text"
                        id="contact"
                        name="contact"
                        autoComplete="email"
                        inputMode={formData.contact.includes("@") ? "email" : "text"}
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        placeholder={contact.formLabels.contactPlaceholder}
                        aria-invalid={Boolean(validationErrors.contact)}
                        aria-describedby={validationErrors.contact ? "contact-error" : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-sm border bg-[#F8F7F4]/40 text-[#14181F] text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] transition-[border-color,background-color,box-shadow] ${
                          validationErrors.contact ? "border-rose-400 bg-rose-50/20" : "border-[#E8E2D5]"
                        }`}
                        required
                      />
                      {validationErrors.contact && (
                        <p id="contact-error" className="text-[11px] text-rose-700 font-medium">{validationErrors.contact}</p>
                      )}
                    </div>
                  </div>

                  {/* Servizio di Interesse */}
                  <div className="space-y-1">
                    <label
                      htmlFor="service"
                      className="block text-xs font-sans font-bold uppercase tracking-wider text-[#0B1E36]"
                    >
                      {contact.formLabels.service}
                    </label>
                    <select
                      id="service"
                      name="service"
                      autoComplete="off"
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#E8E2D5] bg-[#F8F7F4]/40 text-[#14181F] text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] transition-[border-color,background-color,box-shadow]"
                    >
                      {services.items.map((srv) => (
                        <option key={srv.id} value={srv.name}>
                          {srv.name} · {srv.price}
                        </option>
                      ))}
                      <option value="Altro / Progetto Speciale">Altro progetto su misura</option>
                    </select>
                  </div>

                  {/* Messaggio */}
                  <div className="space-y-1">
                    <label
                      htmlFor="message"
                      className="block text-xs font-sans font-bold uppercase tracking-wider text-[#0B1E36]"
                    >
                      {contact.formLabels.message} *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={contact.formLabels.messagePlaceholder}
                      aria-invalid={Boolean(validationErrors.message)}
                      aria-describedby={validationErrors.message ? "message-error" : undefined}
                      className={`w-full px-3.5 py-2.5 rounded-sm border bg-[#F8F7F4]/40 text-[#14181F] text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] transition-[border-color,background-color,box-shadow] ${
                        validationErrors.message ? "border-rose-400 bg-rose-50/20" : "border-[#E8E2D5]"
                      }`}
                      required
                    />
                    {validationErrors.message && (
                      <p id="message-error" className="text-[11px] text-rose-700 font-medium">{validationErrors.message}</p>
                    )}
                  </div>

                  {/* Privacy & Invio */}
                  <div className="pt-2 space-y-3">
                    {/* Checkbox Obbligatoria Consenso GDPR */}
                    <div
                      className={`p-3 rounded-sm border transition-colors ${
                        validationErrors.gdpr
                          ? "bg-rose-50/30 border-rose-400"
                          : "bg-[#F8F7F4] border-[#E8E2D5]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          id="gdpr-consent"
                          name="gdpr-consent"
                          checked={gdprAccepted}
                          aria-invalid={Boolean(validationErrors.gdpr)}
                          aria-describedby={validationErrors.gdpr ? "gdpr-error" : undefined}
                          onChange={(e) => {
                            setGdprAccepted(e.target.checked);
                            if (validationErrors.gdpr) {
                              setValidationErrors((prev) => {
                                const next = { ...prev };
                                delete next.gdpr;
                                return next;
                              });
                            }
                          }}
                          className="mt-0.5 w-4 h-4 rounded-xs border-[#E8E2D5] text-[#8F6707] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] cursor-pointer shrink-0 accent-[#8F6707]"
                          required
                        />
                        <div className="text-[11px] text-[#5A6270] leading-snug">
                          <label
                            htmlFor="gdpr-consent"
                            className="cursor-pointer select-none"
                          >
                            Dichiaro di aver preso visione e accetto la Privacy Policy per il trattamento dei dati personali ai sensi del GDPR (Reg. UE 2016/679).
                          </label>{" "}
                          <button
                            type="button"
                            onClick={() => setIsPrivacyModalOpen(true)}
                            className="text-[#0B1E36] font-bold underline decoration-[#8F6707] hover:text-[#8F6707] transition-colors inline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] rounded-xs"
                          >
                            Leggi informativa
                          </button>
                        </div>
                      </div>
                      {validationErrors.gdpr && (
                        <p id="gdpr-error" className="text-[11px] text-rose-700 font-medium pt-1.5 pl-6.5">
                          {validationErrors.gdpr}
                        </p>
                      )}
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={status === "submitting"}
                      className="w-full py-3.5 px-6 rounded-sm bg-[#8F6707] hover:bg-[#755405] text-white font-sans text-xs sm:text-sm font-bold tracking-wide transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E36] focus-visible:ring-offset-2"
                    >
                      {status === "submitting" ? (
                        <span>{contact.formLabels.submitting}</span>
                      ) : (
                        <>
                          <span>{contact.formLabels.submit}</span>
                          <ArrowRightIcon className="w-4 h-4 shrink-0" />
                        </>
                      )}
                    </motion.button>

                    <p className="text-[11px] text-[#5A6270] text-center leading-relaxed">
                      Nessun vincolo preventivo · Riscontro dalla direzione tecnica entro la giornata lavorativa
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>


      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </section>
  );
}
