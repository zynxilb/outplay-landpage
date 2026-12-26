import React, { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import {
  buildMcpConfigJson,
  validateWaitlistEmail,
  type IntegrationItem,
} from "@/lib/floo-scroll-math";

interface WaitlistModalProps {
  open: boolean;
  onClose: () => void;
  selectedAgentLabel: string;
}

export function WaitlistModal({ open, onClose, selectedAgentLabel }: WaitlistModalProps) {
  const [email, setEmail] = useState("");
  const [teamSize, setTeamSize] = useState("2–10");
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateWaitlistEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmittedEmail(email.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fdfdfd] p-6 shadow-xl border border-neutral-200 text-[#141414]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="waitlist-dialog-title"
              className="text-2xl font-normal tracking-tight"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Get early access
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Invite your team and connect {selectedAgentLabel} to a shared live canvas.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedEmail ? (
          <div className="mt-6 rounded-xl bg-[#f5f8f2] border border-[#dce6d3] p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-[#4a6336]">
              <Check className="w-4 h-4 shrink-0" />
              <span>Workspace invite reserved</span>
            </div>
            <p className="mt-1.5 text-sm text-neutral-700">
              We sent an onboarding link and starter MCP key for{" "}
              <span className="font-medium text-neutral-900">{submittedEmail}</span>.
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
              Back to canvas
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="waitlist-email" className="block text-xs font-medium text-neutral-700">
                Work email
              </label>
              <input
                id="waitlist-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="maya@studio.com"
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#627e4a] focus:outline-none"
              />
              {error && (
                <p role="alert" className="mt-1.5 text-xs text-[#9b4a4a]">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="team-size" className="block text-xs font-medium text-neutral-700">
                Team size
              </label>
              <select
                id="team-size"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#627e4a] focus:outline-none"
              >
                <option value="Solo">Solo designer or builder</option>
                <option value="2–10">2–10 collaborators</option>
                <option value="11–50">11–50 collaborators</option>
                <option value="50+">50+ organization</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#1e1e1e] px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Request access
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
