"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Lock, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LeadConfig } from "@/types/lead";
import { classifyContactValue, isValidPhoneOrEmail } from "@/lib/contactValidation";

interface InteractiveQuizProps {
  data: LeadConfig;
}

export default function InteractiveQuiz({ data }: InteractiveQuizProps) {
  const { meta, content } = data;
  const { quiz, ctaButtonText, trustMicrocopy } = content;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [answer1, setAnswer1] = useState<string>(quiz.question1.options[0]);
  const [answer2, setAnswer2] = useState<string>(quiz.question2.options[0]);
  const [fullName, setFullName] = useState<string>("");
  const [phoneOrEmail, setPhoneOrEmail] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");
  const [contactError, setContactError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const validateNameInput = (el: HTMLInputElement, value: string) => {
    const trimmed = value.trim();
    if (trimmed.length > 0 && trimmed.length < 2) {
      el.setCustomValidity("Inserisci il tuo nome (almeno 2 caratteri).");
    } else {
      el.setCustomValidity("");
    }
  };

  const validateContactInput = (el: HTMLInputElement, value: string) => {
    const trimmed = value.trim();
    if (trimmed.length > 0 && !isValidPhoneOrEmail(trimmed)) {
      el.setCustomValidity("Inserisci un numero di telefono o un indirizzo email valido.");
    } else {
      el.setCustomValidity("");
    }
  };

  const handleSelectStep1 = (opt: string) => {
    setAnswer1(opt);
    setStep(2);
  };

  const handleSelectStep2 = (opt: string) => {
    setAnswer2(opt);
    setStep(3);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = fullName.trim();
    const trimmedContact = phoneOrEmail.trim();
    const nextNameError =
      trimmedName.length < 2 ? "Inserisci il tuo nome (almeno 2 caratteri)." : "";
    const nextContactError = !isValidPhoneOrEmail(trimmedContact)
      ? "Inserisci un numero di telefono o un indirizzo email valido."
      : "";

    setNameError(nextNameError);
    setContactError(nextContactError);

    const nameEl = e.currentTarget.elements.namedItem("name") as HTMLInputElement | null;
    const contactEl = e.currentTarget.elements.namedItem("contact") as HTMLInputElement | null;
    if (nameEl) nameEl.setCustomValidity(nextNameError);
    if (contactEl) contactEl.setCustomValidity(nextContactError);

    if (nextNameError) {
      nameEl?.focus();
      return;
    }
    if (nextContactError) {
      contactEl?.focus();
      return;
    }

    setIsSubmitting(true);
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: data.slug,
        companyName: meta.companyName,
        eventType: "quiz_conversion",
      }),
      keepalive: true,
    }).catch(() => {});
    submitTimerRef.current = setTimeout(() => {
      submitTimerRef.current = null;
      setIsSubmitting(false);
      setStep(4);
    }, 250);
  };

  const handleInstantDemoSimulation = () => {
    setNameError("");
    setContactError("");
    if (!fullName) setFullName("Marco Bianchi");
    if (!phoneOrEmail) setPhoneOrEmail("340 892 3411");
    setStep(4);
  };

  const handleReset = () => {
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    setIsSubmitting(false);
    setNameError("");
    setContactError("");
    setFullName("");
    setPhoneOrEmail("");
    setStep(1);
  };

  const submittedContact = phoneOrEmail.trim() || "340 892 3411";
  const contactKind = classifyContactValue(submittedContact);
  const contactSummaryLabel =
    contactKind === "email"
      ? "Email:"
      : contactKind === "phone"
      ? "Telefono:"
      : "Recapito:";

  return (
    <div className="rounded-2xl bg-white border border-stone-200/90 shadow-[0_4px_25px_rgba(0,0,0,0.06)] overflow-hidden">
      {/* Header Quiz con Indicatore Fasi */}
      <div className="p-5 sm:p-6 bg-[#FAFAF9] border-b border-stone-200/80 flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
            Simulatore Preventivo Online
          </span>
          <span className="text-sm sm:text-base font-bold text-stone-900">
            {step === 4
              ? "Richiesta ricevuta"
              : step === 3
              ? quiz.finalStepTitle
              : "Calcola la tua stima in 2 passaggi"}
          </span>
        </div>

        <span className="text-xs font-semibold text-stone-700 px-2.5 py-1 rounded-md bg-white border border-stone-200/90 shadow-2xs tabular-nums">
          {step === 4 ? "Completato" : `${step} / 3`}
        </span>
      </div>

      {/* Barra di progresso */}
      <div className="w-full h-1 bg-stone-100">
        <div
          style={{
            backgroundColor: "var(--primary)",
            width: step === 1 ? "33%" : step === 2 ? "66%" : "100%",
          }}
          className="h-full transition-all duration-300"
        />
      </div>

      <div className="p-6 sm:p-7">
        <AnimatePresence mode="wait" initial={false}>
          {/* STEP 1 */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-stone-900 leading-snug">
                  {quiz.question1.title}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  Seleziona una risposta per continuare:
                </p>
              </div>

              <div className="space-y-2.5">
                {quiz.question1.options.map((opt, idx) => {
                  const selected = answer1 === opt;
                  return (
                    <motion.button
                      whileHover={{ scale: 1.006 }}
                      whileTap={{ scale: 0.985 }}
                      key={idx}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectStep1(opt)}
                      className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 ${
                        selected
                          ? "border-stone-900 bg-stone-50/80 shadow-2xs"
                          : "border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50/40"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          style={{
                            borderColor: selected ? "var(--primary)" : "#A8A29E",
                            backgroundColor: selected ? "var(--primary)" : "transparent",
                          }}
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0"
                        >
                          {selected && <Check className="w-3 h-3 text-white stroke-[2.5]" />}
                        </span>
                        <span className="font-medium text-sm sm:text-[15px] text-stone-900">
                          {opt}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Indietro
                </button>
                <span className="text-xs text-stone-500 truncate max-w-[220px]">
                  Scelta: <strong className="text-stone-800">{answer1}</strong>
                </span>
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-bold text-stone-900 leading-snug">
                  {quiz.question2.title}
                </h3>
              </div>

              <div className="space-y-2.5">
                {quiz.question2.options.map((opt, idx) => {
                  const selected = answer2 === opt;
                  return (
                    <motion.button
                      whileHover={{ scale: 1.006 }}
                      whileTap={{ scale: 0.985 }}
                      key={idx}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectStep2(opt)}
                      className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/30 ${
                        selected
                          ? "border-stone-900 bg-stone-50/80 shadow-2xs"
                          : "border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50/40"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          style={{
                            borderColor: selected ? "var(--primary)" : "#A8A29E",
                            backgroundColor: selected ? "var(--primary)" : "transparent",
                          }}
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0"
                        >
                          {selected && <Check className="w-3 h-3 text-white stroke-[2.5]" />}
                        </span>
                        <span className="font-medium text-sm sm:text-[15px] text-stone-900">
                          {opt}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <motion.form
              key="step-3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Modifica risposte
                </button>
                <span className="text-xs text-emerald-700 font-semibold">
                  Ultimo passaggio
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 text-xs space-y-1">
                <div className="text-stone-500">Riepilogo richieste:</div>
                <div className="font-medium text-stone-800">
                  {answer1} · {answer2}
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="lead-name"
                    className="block text-xs font-semibold text-stone-800 mb-1"
                  >
                    Nome e Cognome
                  </label>
                  <span id="lead-name-hint" className="block text-xs text-stone-500 mb-1.5">
                    Es. Marco Bianchi
                  </span>
                  <input
                    id="lead-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFullName(val);
                      validateNameInput(e.currentTarget, val);
                      if (nameError && val.trim().length >= 2) {
                        setNameError("");
                      }
                    }}
                    onBlur={(e) => {
                      const trimmed = e.currentTarget.value.trim();
                      validateNameInput(e.currentTarget, e.currentTarget.value);
                      if (!trimmed || trimmed.length < 2) {
                        e.currentTarget.setCustomValidity(
                          "Inserisci il tuo nome (almeno 2 caratteri)."
                        );
                        setNameError("Inserisci il tuo nome (almeno 2 caratteri).");
                      } else {
                        setNameError("");
                      }
                    }}
                    aria-invalid={Boolean(nameError)}
                    aria-describedby="lead-name-hint lead-name-error"
                    aria-errormessage="lead-name-error"
                    placeholder="Il tuo nome e cognome"
                    className={`quiz-input w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-white border text-stone-900 placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 transition-colors ${
                      nameError ? "border-red-700 bg-red-50/40" : "border-stone-300"
                    }`}
                  />
                  <div
                    id="lead-name-error"
                    role="alert"
                    className={`quiz-error-msg ${
                      nameError ? "flex" : "hidden"
                    } items-center gap-1.5 text-xs text-red-700 mt-1.5 font-medium`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{nameError || "Inserisci il tuo nome (almeno 2 caratteri)."}</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-contact"
                    className="block text-xs font-semibold text-stone-800 mb-1"
                  >
                    Telefono o Email
                  </label>
                  <span id="lead-contact-hint" className="block text-xs text-stone-500 mb-1.5">
                    Per ricevere il preventivo o concordare il sopralluogo (es. 340 123 4567 oppure nome@azienda.it)
                  </span>
                  <input
                    id="lead-contact"
                    name="contact"
                    type="text"
                    required
                    value={phoneOrEmail}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhoneOrEmail(val);
                      validateContactInput(e.currentTarget, val);
                      if (contactError && isValidPhoneOrEmail(val)) {
                        setContactError("");
                      }
                    }}
                    onBlur={(e) => {
                      const trimmed = e.currentTarget.value.trim();
                      validateContactInput(e.currentTarget, e.currentTarget.value);
                      if (!trimmed || !isValidPhoneOrEmail(trimmed)) {
                        e.currentTarget.setCustomValidity(
                          "Inserisci un numero di telefono o un indirizzo email valido."
                        );
                        setContactError(
                          "Inserisci un numero di telefono o un indirizzo email valido."
                        );
                      } else {
                        setContactError("");
                      }
                    }}
                    aria-invalid={Boolean(contactError)}
                    aria-describedby="lead-contact-hint lead-contact-error"
                    aria-errormessage="lead-contact-error"
                    placeholder="Es. 340 123 4567 oppure nome@azienda.it"
                    className={`quiz-input w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-white border text-stone-900 placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 transition-colors ${
                      contactError ? "border-red-700 bg-red-50/40" : "border-stone-300"
                    }`}
                  />
                  <div
                    id="lead-contact-error"
                    role="alert"
                    className={`quiz-error-msg ${
                      contactError ? "flex" : "hidden"
                    } items-center gap-1.5 text-xs text-red-700 mt-1.5 font-medium`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {contactError ||
                        "Inserisci un numero di telefono o un indirizzo email valido."}
                    </span>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting}
                style={{ backgroundColor: "var(--accent)" }}
                className="demo-btn w-full py-3.5 px-6 rounded-lg text-white font-semibold text-sm sm:text-[15px] flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                <span>{isSubmitting ? "Invio in corso…" : ctaButtonText}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleInstantDemoSimulation}
                  className="text-xs text-stone-500 hover:text-stone-900 underline underline-offset-4 cursor-pointer"
                >
                  Stai provando la demo? Simula l&apos;invio per vedere la scheda lead →
                </button>
              </div>
            </motion.form>
          )}

          {/* STEP 4: SCHERMATA DI CONFERMA PER L'IMPRENDITORE */}
          {step === 4 && (
            <motion.div
              key="step-4"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <p className="text-sm font-semibold text-emerald-950">
                  Simulazione completata
                </p>
                <p className="text-xs text-emerald-900 mt-1 leading-relaxed">
                  Ecco la scheda già filtrata che riceveresti in tempo reale su WhatsApp o via
                  email ogni volta che un potenziale cliente compila il modulo:
                </p>
              </div>

              <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200 font-semibold text-stone-900">
                  <span>Nuova richiesta preventivo · {meta.city}</span>
                  <span className="text-emerald-700">Qualificata</span>
                </div>
                <div className="space-y-1.5 text-stone-700">
                  <div>
                    <span className="text-stone-500">Cliente:</span>{" "}
                    <strong className="text-stone-900">{fullName.trim() || "Marco Bianchi"}</strong>
                  </div>
                  <div>
                    <span className="text-stone-500">{contactSummaryLabel}</span>{" "}
                    <strong className="text-stone-900 break-all">{submittedContact}</strong>
                  </div>
                  <div>
                    <span className="text-stone-500">Immobile / Intervento:</span>{" "}
                    <strong className="text-stone-900">{answer1}</strong>
                  </div>
                  <div>
                    <span className="text-stone-500">Dettaglio:</span>{" "}
                    <strong className="text-stone-900">{answer2}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Riprova il simulatore dall&apos;inizio
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-center gap-1.5 text-xs text-stone-500">
          <Lock className="w-3.5 h-3.5 shrink-0 text-stone-400" />
          <span>{trustMicrocopy}</span>
        </div>
      </div>
    </div>
  );
}
