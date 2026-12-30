import React, { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import {
  buildMcpConfigJson,
  validateWaitlistEmail,
  type IntegrationItem,
} from "@/lib/outplay-scroll-math";

interface WaitlistModalProps {
  open: boolean;
  onClose: () => void;
  selectedAgentLabel: string;
  lang?: "en" | "ar";
}

export function WaitlistModal({ open, onClose, lang = "en" }: WaitlistModalProps) {
  const isAr = lang === "ar";
  const [email, setEmail] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateWaitlistEmail(email);
    if (validationError) {
      setError(
        isAr
          ? !email.trim()
            ? "يرجى إدخال بريدك الإلكتروني."
            : "أدخل بريدًا إلكترونيًا صحيحًا (مثال: player@outplay.chess)."
          : validationError,
      );
      return;
    }
    setError(null);
    setSubmittedEmail(email.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-dialog-title"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      style={isAr ? { fontFamily: "'IBM Plex Sans Arabic', 'DM Sans', system-ui, sans-serif", letterSpacing: 0 } : undefined}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fdfdfd] p-6 shadow-xl border border-neutral-200 text-[#141414]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="waitlist-dialog-title"
              className="text-2xl font-medium"
              style={isAr ? undefined : { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 400, letterSpacing: "-0.02em" }}
            >
              {isAr ? "احصل على وصول مبكر" : "Get early access"}
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              {isAr
                ? "انضم إلى قائمة انتظار Outplay لتجربة التحليل واللعب والتعلم فور الإطلاق."
                : "Join the Outplay waitlist to experience play, analysis, and learning at launch."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق النافذة" : "Close modal"}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedEmail ? (
          <div className="mt-6 rounded-xl bg-[#f5f8f2] border border-[#dce6d3] p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-[#4a6336]">
              <Check className="w-4 h-4 shrink-0" />
              <span>{isAr ? "تم حجز مكانك" : "Early access reserved"}</span>
            </div>
            <p className="mt-1.5 text-sm text-neutral-700">
              {isAr ? (
                <>
                  سنرسل رابط الدعوة إلى{" "}
                  <span className="font-medium text-neutral-900" dir="ltr">
                    {submittedEmail}
                  </span>{" "}
                  قريبًا.
                </>
              ) : (
                <>
                  We&rsquo;ll send your invite link to{" "}
                  <span className="font-medium text-neutral-900">{submittedEmail}</span> soon.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedEmail(null);
                setEmail("");
                onClose();
              }}
              className="mt-4 w-full rounded-lg bg-[#1e1e1e] px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {isAr ? "العودة للصفحة الرئيسية" : "Back to Outplay"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="waitlist-email" className="block text-xs font-medium text-neutral-700">
                {isAr ? "البريد الإلكتروني" : "Email address"}
              </label>
              <input
                id="waitlist-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="player@outplay.chess"
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#F02D36] focus:outline-none"
              />
              {error && (
                <p role="alert" className="mt-1.5 text-xs text-[#b42318]">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="player-level" className="block text-xs font-medium text-neutral-700">
                {isAr ? "مستواك في الشطرنج" : "Chess experience"}
              </label>
              <select
                id="player-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#F02D36] focus:outline-none"
              >
                <option value="Beginner">{isAr ? "مبتدئ" : "Beginner"}</option>
                <option value="Intermediate">{isAr ? "متوسط" : "Intermediate"}</option>
                <option value="Advanced">{isAr ? "متقدم" : "Advanced"}</option>
                <option value="Club / Master">{isAr ? "لاعب نادٍ / أستاذ" : "Club / Master"}</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#1e1e1e] px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                {isAr ? "اطلب الوصول" : "Request access"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface ConfigModalProps {
  open: boolean;
  onClose: () => void;
  agentLabel: string;
}

export function McpConfigModal({ open, onClose, agentLabel }: ConfigModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const configText = buildMcpConfigJson(agentLabel);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(configText);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; visual confirmation still updates.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mcp-dialog-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#fdfdfd] p-6 shadow-xl border border-neutral-200 text-[#141414]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="mcp-dialog-title"
              className="text-2xl font-normal tracking-tight"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {agentLabel} MCP configuration
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Add this server block to your MCP client configuration to draw directly onto your team canvas.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close MCP config modal"
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-xl bg-[#161616] p-4 text-xs leading-relaxed text-neutral-100 font-mono">
          {configText}
        </pre>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e1e1e] px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied JSON" : "Copy JSON"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface IntegrationsModalProps {
  open: boolean;
  onClose: () => void;
  integrations: IntegrationItem[];
  connectedMap: Record<string, boolean>;
  onToggleIntegration: (id: string) => void;
}

export function IntegrationsModal({
  open,
  onClose,
  integrations,
  connectedMap,
  onToggleIntegration,
}: IntegrationsModalProps) {
  if (!open) return null;

  const connectedCount = Object.values(connectedMap).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="integrations-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fdfdfd] p-6 shadow-xl border border-neutral-200 text-[#141414]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="integrations-dialog-title"
              className="text-2xl font-normal tracking-tight"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Connected workspace tools
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              {connectedCount} of {integrations.length} integrations active in your team space.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close integrations modal"
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="mt-5 divide-y divide-neutral-200 border-y border-neutral-200">
          {integrations.map((item) => {
            const isConnected = Boolean(connectedMap[item.id]);
            return (
              <li key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                  <p className="text-xs text-neutral-500">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleIntegration(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isConnected
                      ? "bg-[#eef3ea] text-[#4e6939] hover:bg-[#e3ecdc]"
                      : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                  }`}
                >
                  {isConnected ? "Connected" : "Connect"}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1e1e1e] px-5 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
