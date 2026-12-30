import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Info, Lock, X } from "lucide-react";
import {
  DEMO_INSIGHT_CARDS,
  DEMO_PREVIEW_BADGE,
  DEMO_PREVIEW_DISCLAIMER,
  REGISTRATION_PROTOTYPE_NOTICE,
  SAMPLE_PGN_SNIPPET,
  validatePgnSubmission,
  type DemoFlowStep,
} from "@/lib/outplay-demo-flow";

interface OutplayAnalyzeDemoProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
  lang?: "en" | "ar";
}

interface DemoCopy {
  stepLabels: Record<DemoFlowStep, string>;
  progressAria: string;
  closeAria: string;
  inputHeading: string;
  inputDescBefore: string;
  inputDescShare: string;
  inputDescMid: string;
  inputDescPgn: string;
  inputDescAfter: string;
  pgnLabel: string;
  loadSample: string;
  clear: string;
  emptyHint: string;
  readyHint: (count: number) => string;
  notStored: string;
  emptyError: string;
  cancel: string;
  analyze: string;
  previewBadge: string;
  resultsHeading: string;
  disclaimer: string;
  sampleTag: string;
  cards: Array<{ id: string; category: string; headline: string; detail: string; meta: string }>;
  backToPgn: string;
  continueFull: string;
  onboardingEyebrow: string;
  regHeading: string;
  regDesc: string;
  regNotice: string;
  includedTitle: string;
  includedItems: [string, string, string];
  emailLabel: string;
  handleLabel: string;
  regUnavailable: string;
  backToCards: string;
  returnLanding: string;
}

const DEMO_COPY: Record<"en" | "ar", DemoCopy> = {
  en: {
    stepLabels: {
      "pgn-input": "01. Paste PGN",
      "demo-results": "02. Demo Insights",
      "registration-gate": "03. Account Gate",
    },
    progressAria: "Prototype progress",
    closeAria: "Close Analyze prototype",
    inputHeading: "Analyze your game",
    inputDescBefore: "Paste any PGN from Chess.com or Lichess (open your game, click ",
    inputDescShare: "Share / Export",
    inputDescMid: ", and copy the ",
    inputDescPgn: "PGN",
    inputDescAfter: " text) to preview Outplay’s post-game insight cards.",
    pgnLabel: "Game PGN notation",
    loadSample: "Load sample PGN",
    clear: "Clear",
    emptyHint: "Empty state — paste your game moves or load a sample PGN.",
    readyHint: (n) => `${n} line${n === 1 ? "" : "s"} ready in browser memory only`,
    notStored: "Not stored or transmitted",
    emptyError: "",
    cancel: "Cancel",
    analyze: "Analyze",
    previewBadge: DEMO_PREVIEW_BADGE,
    resultsHeading: "Example post-game insights",
    disclaimer: DEMO_PREVIEW_DISCLAIMER,
    sampleTag: "Sample",
    cards: DEMO_INSIGHT_CARDS.map((card) => ({ ...card })),
    backToPgn: "Back to PGN input",
    continueFull: "Continue to Full Analysis",
    onboardingEyebrow: "Account onboarding preview",
    regHeading: "Continue to Full Analysis",
    regDesc:
      "Preview how Outplay introduces your personal workspace, opening study notebook, and full game breakdown after registering.",
    regNotice: REGISTRATION_PROTOTYPE_NOTICE,
    includedTitle: "Included in your workspace",
    includedItems: [
      "Move-by-move game review workspace",
      "Opening repertoire & critical moment archive",
      "Saved study sessions across desktop and mobile",
    ],
    emailLabel: "Email address (preview only)",
    handleLabel: "Outplay handle (preview only)",
    regUnavailable: "Registration unavailable in prototype",
    backToCards: "Back to demo cards",
    returnLanding: "Return to landing page",
  },
  ar: {
    stepLabels: {
      "pgn-input": "٠١. لصق PGN",
      "demo-results": "٠٢. نتائج تجريبية",
      "registration-gate": "٠٣. بوابة الحساب",
    },
    progressAria: "تقدم المعاينة",
    closeAria: "إغلاق نافذة التحليل التجريبي",
    inputHeading: "حلّل مباراتك",
    inputDescBefore: "الصق نص PGN من Chess.com أو Lichess (افتح المباراة، اضغط ",
    inputDescShare: "Share / Export",
    inputDescMid: "، وانسخ نص ",
    inputDescPgn: "PGN",
    inputDescAfter: ") لمعاينة بطاقات تحليل Outplay بعد المباراة.",
    pgnLabel: "تدوين المباراة (PGN)",
    loadSample: "تحميل مباراة تجريبية",
    clear: "مسح",
    emptyHint: "الحقل فارغ — الصق نقلات مباراتك أو حمّل نموذجًا تجريبيًا.",
    readyHint: (n) => `${n} سطر جاهز في ذاكرة المتصفح فقط`,
    notStored: "لا يُحفظ ولا يُرسل",
    emptyError: "يرجى لصق نص PGN للمباراة أعلاه (أو تحميل النموذج التجريبي) لعرض البطاقات.",
    cancel: "إلغاء",
    analyze: "تحليل",
    previewBadge: "معاينة تجريبية · بيانات نموذجية توضيحية",
    resultsHeading: "أمثلة لتحليل ما بعد المباراة",
    disclaimer:
      "تستخدم هذه البطاقات الأربع بيانات تجريبية ثابتة لأغراض المعاينة فقط، وليست ناتجة عن تحليل ملف PGN المُدخل أو محرك شطرنج مباشر.",
    sampleTag: "نموذج",
    cards: [
      {
        id: "overview",
        category: "نظرة عامة",
        headline: "هيكل الصقلي المفتوح مع تبييت في اتجاهين متعاكسين",
        detail:
          "مثال توضيحي يعرض كيفية تلخيص Outplay لمرحلة الافتتاح وإيقاع كسر البيادق والانتقال إلى نهاية المباراة.",
        meta: "فصل تجريبي · الافتتاح ووسط المباراة",
      },
      {
        id: "best-moment",
        category: "أفضل لحظة",
        headline: "تمركز الحصان في الوسط أمّن المربعات الداكنة المهمة",
        detail:
          "مثال يوضّح كيفية إبراز نقاط التحول في نشاط القطع وتوقيت أمان الملك ضمن ملخص المباراة.",
        meta: "لقطة توضيحية · مثال النقلة 19",
      },
      {
        id: "critical-mistake",
        category: "خطأ حاسم",
        headline: "تقدّم مبكر على الجناح أتاح ردًا مضادًا في الوسط",
        detail:
          "تنبيه تجريبي يوضح طريقة عرض الهفوات التكتيكية والتنازلات في هيكل البيادق للمراجعة المركّزة.",
        meta: "نقطة تحول توضيحية · مثال النقلة 24",
      },
      {
        id: "improvement-tip",
        category: "نصيحة للتطوير",
        headline: "راقب كسور بيادق الخصم قبل الهجوم على الجناح",
        detail:
          "قبل الالتزام بهجوم جانبي، تأكد من أن الوسط مغلق أو محمي ضد الضربات المضادة المباشرة.",
        meta: "عادة دراسية · تمييز الأنماط",
      },
    ],
    backToPgn: "العودة لإدخال PGN",
    continueFull: "المتابعة للتحليل الكامل",
    onboardingEyebrow: "معاينة إنشاء الحساب",
    regHeading: "المتابعة للتحليل الكامل",
    regDesc:
      "تعرّف على طريقة عرض مساحة العمل الشخصية، ودفتر الافتتاحيات، والتحليل الكامل للمباراة بعد التسجيل.",
    regNotice:
      "تنبيه معاينة: التسجيل غير متاح في هذه النسخة التجريبية. عرض هذه الصفحة لا ينشئ حسابًا ولا يقوم بتسجيل الدخول أو حفظ نص PGN.",
    includedTitle: "مزايا مساحة عملك",
    includedItems: [
      "مراجعة المباراة نقلة بنقلة",
      "مخزون الافتتاحيات وأرشيف اللحظات الحاسمة",
      "حفظ جلسات الدراسة عبر الكمبيوتر والهاتف",
    ],
    emailLabel: "البريد الإلكتروني (للمعاينة فقط)",
    handleLabel: "اسم المستخدم في Outplay (للمعاينة فقط)",
    regUnavailable: "التسجيل غير متاح في المعاينة",
    backToCards: "العودة للبطاقات التجريبية",
    returnLanding: "العودة إلى الصفحة الرئيسية",
  },
};

export function OutplayAnalyzeDemo({
  open,
  onClose,
  returnFocusRef,
  lang = "en",
}: OutplayAnalyzeDemoProps) {
  const isAr = lang === "ar";
  const t = DEMO_COPY[lang];
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [step, setStep] = useState<DemoFlowStep>("pgn-input");
  const [pgnText, setPgnText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      // Do not persist or retain submitted PGN text after closing the prototype panel.
      setStep("pgn-input");
      setPgnText("");
      setValidationError(null);
      return;
    }

    const rafId = requestAnimationFrame(() => {
      if (step === "pgn-input") {
        textareaRef.current?.focus();
      } else {
        headingRef.current?.focus();
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [open, step]);

  const handleClose = () => {
    onClose();
    requestAnimationFrame(() => {
      returnFocusRef?.current?.focus();
    });
  };

  if (!open) return null;

  const handleAnalyzeSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const error = validatePgnSubmission(pgnText);
    if (error) {
      setValidationError(isAr ? t.emptyError : error);
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);
    setStep("demo-results");
  };

  const handleLoadSample = () => {
    setPgnText(SAMPLE_PGN_SNIPPET);
    setValidationError(null);
    textareaRef.current?.focus();
  };

  const lineCount = pgnText.trim() ? pgnText.trim().split(/\r?\n/).length : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 motion-safe:animate-[outplayFadeIn_200ms_cubic-bezier(0.16,1,0.3,1)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outplay-demo-heading"
      data-testid="outplay-analyze-dialog"
      data-demo-step={step}
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      style={isAr ? { fontFamily: "'IBM Plex Sans Arabic', 'DM Sans', system-ui, sans-serif", letterSpacing: 0 } : undefined}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <style>{`
        @keyframes outplayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes outplayPanelRise {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="relative w-full max-w-3xl max-h-[calc(100svh-24px)] sm:max-h-[calc(100svh-48px)] overflow-y-auto rounded-2xl border border-[#242731] bg-[#08090C] text-[#F5F5F5] shadow-[0_32px_96px_rgba(0,0,0,0.92)] motion-safe:animate-[outplayPanelRise_240ms_cubic-bezier(0.16,1,0.3,1)]">
        {/* Top editorial progress & close bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#1B1D25] bg-[#08090C]/95 px-4 py-3.5 backdrop-blur-sm sm:px-7 sm:py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 text-xs min-w-0">
            <span
              dir="ltr"
              className="text-base font-medium text-[#F5F5F5] leading-none sm:leading-normal"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Outplay
            </span>
            <span className="hidden sm:inline text-[#3F4350]" aria-hidden="true">
              /
            </span>
            <div
              className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs overflow-x-auto"
              aria-label={t.progressAria}
            >
              {(["pgn-input", "demo-results", "registration-gate"] as const).map((stepKey) => {
                const isActive = step === stepKey;
                return (
                  <span
                    key={stepKey}
                    className={
                      isActive
                        ? "whitespace-nowrap font-medium text-[#F5F5F5] underline decoration-[#F02D36] decoration-2 underline-offset-4"
                        : "whitespace-nowrap text-[#717684]"
                    }
                  >
                    {t.stepLabels[stepKey]}
                  </span>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.closeAria}
            data-testid="outplay-demo-close"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#242731] bg-[#0E1015] text-[#A1A1AA] transition-colors hover:border-[#3A3F4D] hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Step 1: PGN Input Experience */}
        {step === "pgn-input" ? (
          <form
            onSubmit={handleAnalyzeSubmit}
            className="p-5 sm:p-7 space-y-5"
            noValidate
            data-testid="outplay-pgn-step"
          >
            <div className="space-y-2">
              <h2
                id="outplay-demo-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-2xl sm:text-3xl font-medium text-[#F5F5F5] focus:outline-none"
                style={isAr ? undefined : { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 400, letterSpacing: "-0.02em" }}
              >
                {t.inputHeading}
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-2xl">
                {t.inputDescBefore}
                <span className="text-[#E4E4E7]" dir="ltr">{t.inputDescShare}</span>
                {t.inputDescMid}
                <span className="text-[#E4E4E7]" dir="ltr">{t.inputDescPgn}</span>
                {t.inputDescAfter}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="outplay-pgn-textarea"
                  className="text-xs font-medium text-[#D4D4D8]"
                >
                  {t.pgnLabel}
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    data-testid="load-sample-pgn"
                    className="min-h-8 text-xs font-medium text-[#D4D4D8] underline decoration-[#52525B] underline-offset-4 transition-colors hover:text-[#F5F5F5] hover:decoration-[#F02D36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer"
                  >
                    {t.loadSample}
                  </button>
                  {pgnText ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPgnText("");
                        setValidationError(null);
                        textareaRef.current?.focus();
                      }}
                      className="min-h-8 text-xs text-[#8E939E] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer"
                    >
                      {t.clear}
                    </button>
                  ) : null}
                </div>
              </div>

              <textarea
                id="outplay-pgn-textarea"
                ref={textareaRef}
                dir="ltr"
                value={pgnText}
                onChange={(event) => {
                  setPgnText(event.target.value);
                  if (validationError) setValidationError(null);
                }}
                rows={7}
                spellCheck={false}
                placeholder={`[Event "Rated Rapid Game"]\n1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 ...`}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError ? "outplay-pgn-error" : "outplay-pgn-empty-hint"
                }
                data-testid="outplay-pgn-textarea"
                className="w-full rounded-xl border border-[#242731] bg-[#0D0F14] px-4 py-3.5 text-left text-xs sm:text-sm leading-relaxed text-[#F5F5F5] placeholder:text-[#525866] focus:border-[#F02D36] focus:outline-none"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              />

              {validationError ? (
                <p
                  id="outplay-pgn-error"
                  role="alert"
                  data-testid="outplay-pgn-error"
                  className="text-xs font-medium text-[#FF7A80]"
                >
                  {validationError}
                </p>
              ) : (
                <div
                  id="outplay-pgn-empty-hint"
                  className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E939E]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#717684]" aria-hidden="true" />
                    {lineCount > 0 ? t.readyHint(lineCount) : t.emptyHint}
                  </span>
                  <span>{t.notStored}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1D25] pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-11 rounded-lg border border-[#242731] bg-transparent px-4 py-2.5 text-sm font-medium text-[#D4D4D8] transition-colors hover:border-[#3A3F4D] hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                data-testid="outplay-pgn-submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-transparent bg-[#F5F5F5] px-6 py-2.5 text-sm font-semibold text-[#000000] transition-colors hover:bg-[#FFFFFF] hover:border-[#F02D36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                <span>{t.analyze}</span>
                <ForwardArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}

        {/* Step 2: Four Illustrative Demo Analysis Cards */}
        {step === "demo-results" ? (
          <div className="p-5 sm:p-7 space-y-5" data-testid="outplay-demo-results-step">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <p
                  className="text-xs font-medium text-[#FF7A80]"
                  data-testid="demo-preview-label"
                >
                  {t.previewBadge}
                </p>
                <h2
                  id="outplay-demo-heading"
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl sm:text-3xl font-medium text-[#F5F5F5] focus:outline-none"
                  style={isAr ? undefined : { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 400, letterSpacing: "-0.02em" }}
                >
                  {t.resultsHeading}
                </h2>
              </div>
            </div>

            <div
              className="flex items-start gap-2.5 rounded-xl border border-[#2A2D38] bg-[#0D0F14] px-4 py-3 text-xs leading-relaxed text-[#D4D4D8]"
              data-testid="demo-preview-disclaimer"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F02D36]" aria-hidden="true" />
              <p>{t.disclaimer}</p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {t.cards.map((card, index) => (
                <article
                  key={card.id}
                  data-testid={`demo-insight-card-${card.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#242731] bg-[#0D0F14] p-4 sm:p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8E939E]">
                      <span className="font-medium text-[#E4E4E7]">
                        0{index + 1}. {card.category}
                      </span>
                      <span>{t.sampleTag}</span>
                    </div>
                    <h3 className="text-base font-medium leading-snug text-[#F5F5F5]">
                      {card.headline}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
                      {card.detail}
                    </p>
                  </div>
                  <p className="border-t border-[#1B1D25] pt-2.5 text-xs text-[#8E939E]">
                    {card.meta}
                  </p>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1D25] pt-4">
              <button
                type="button"
                onClick={() => setStep("pgn-input")}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#242731] bg-transparent px-4 py-2.5 text-sm font-medium text-[#D4D4D8] transition-colors hover:border-[#3A3F4D] hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                <BackArrow className="h-4 w-4" aria-hidden="true" />
                <span>{t.backToPgn}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep("registration-gate")}
                data-testid="continue-full-analysis"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-transparent bg-[#F5F5F5] px-6 py-2.5 text-sm font-semibold text-[#000000] transition-colors hover:bg-[#FFFFFF] hover:border-[#F02D36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                <span>{t.continueFull}</span>
                <ForwardArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Step 3: Demo Registration Gate Prototype */}
        {step === "registration-gate" ? (
          <div className="p-5 sm:p-7 space-y-5" data-testid="outplay-registration-step">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#FF7A80]">
                {t.onboardingEyebrow}
              </p>
              <h2
                id="outplay-demo-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-2xl sm:text-3xl font-medium text-[#F5F5F5] focus:outline-none"
                style={isAr ? undefined : { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 400, letterSpacing: "-0.02em" }}
              >
                {t.regHeading}
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-xl">
                {t.regDesc}
              </p>
            </div>

            <div
              className="flex items-start gap-2.5 rounded-xl border border-[#3B2326] bg-[#140B0D] px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#F5D0D3]"
              role="note"
              data-testid="registration-prototype-notice"
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#F02D36]" aria-hidden="true" />
              <p>{t.regNotice}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 rounded-xl border border-[#242731] bg-[#0D0F14] p-4 sm:grid-cols-2 sm:p-5">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-[#F5F5F5]">
                  {t.includedTitle}
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#A1A1AA]">
                  {t.includedItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4D4D8]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`space-y-3 border-t border-[#1B1D25] pt-4 sm:border-t-0 sm:pt-0 ${
                  isAr ? "sm:border-r sm:pr-5" : "sm:border-l sm:pl-5"
                }`}
              >
                <div>
                  <label
                    htmlFor="prototype-reg-email"
                    className="block text-xs font-medium text-[#D4D4D8]"
                  >
                    {t.emailLabel}
                  </label>
                  <input
                    id="prototype-reg-email"
                    type="email"
                    dir="ltr"
                    disabled
                    value=""
                    placeholder="player@outplay.chess"
                    className="mt-1.5 w-full rounded-lg border border-[#242731] bg-[#08090C] px-3.5 py-2.5 text-sm text-[#717684] placeholder:text-[#525866] opacity-75 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prototype-reg-handle"
                    className="block text-xs font-medium text-[#D4D4D8]"
                  >
                    {t.handleLabel}
                  </label>
                  <input
                    id="prototype-reg-handle"
                    type="text"
                    dir="ltr"
                    disabled
                    value=""
                    placeholder="@chessplayer"
                    className="mt-1.5 w-full rounded-lg border border-[#242731] bg-[#08090C] px-3.5 py-2.5 text-sm text-[#717684] placeholder:text-[#525866] opacity-75 cursor-not-allowed"
                  />
                </div>
                <button
                  type="button"
                  disabled
                  data-testid="prototype-create-account-disabled"
                  className="w-full min-h-11 rounded-lg border border-[#2A2D38] bg-[#141720] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#8E939E] cursor-not-allowed"
                >
                  {t.regUnavailable}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1D25] pt-4">
              <button
                type="button"
                onClick={() => setStep("demo-results")}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#242731] bg-transparent px-4 py-2.5 text-sm font-medium text-[#D4D4D8] transition-colors hover:border-[#3A3F4D] hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                <BackArrow className="h-4 w-4" aria-hidden="true" />
                <span>{t.backToCards}</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                data-testid="return-to-landing"
                className="min-h-11 rounded-lg border border-transparent bg-[#F5F5F5] px-5 py-2.5 text-sm font-semibold text-[#000000] transition-colors hover:bg-[#FFFFFF] hover:border-[#F02D36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                {t.returnLanding}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
