import React from "react";
import { OutplayBentoHeader } from "./outplay-bento-header";

export interface OutplayBentoSlotMeta {
  id: number;
  key: string;
  gridClass: string;
  accentTint: "obsidian" | "graphite" | "red";
}

export const OUTPLAY_BENTO_SLOTS: readonly OutplayBentoSlotMeta[] = [
  { id: 0, key: "workspace-bar", gridClass: "ob-slot-toolbar", accentTint: "obsidian" },
  { id: 1, key: "trajectory", gridClass: "ob-slot-trajectory", accentTint: "red" },
  { id: 2, key: "balance", gridClass: "ob-slot-balance", accentTint: "graphite" },
  { id: 3, key: "tier", gridClass: "ob-slot-kpi", accentTint: "red" },
  { id: 4, key: "volume", gridClass: "ob-slot-kpi", accentTint: "graphite" },
  { id: 5, key: "precision", gridClass: "ob-slot-kpi", accentTint: "obsidian" },
  { id: 6, key: "sequence", gridClass: "ob-slot-kpi", accentTint: "graphite" },
  { id: 7, key: "sessions", gridClass: "ob-slot-bottom", accentTint: "obsidian" },
  { id: 8, key: "repertoire", gridClass: "ob-slot-bottom", accentTint: "graphite" },
];

interface BentoCopy {
  brand: string;
  workspaceSub: string;
  ranges: readonly [string, string, string, string];
  langTag: string;
  trajectoryTitle: string;
  trajectoryMeta: string;
  trajectoryModes: readonly [string, string, string];
  balanceTitle: string;
  balanceSub: string;
  balanceRows: readonly [string, string, string];
  tierTitle: string;
  tierSub: string;
  volumeTitle: string;
  volumeSub: string;
  precisionTitle: string;
  precisionSub: string;
  sequenceTitle: string;
  sequenceSub: string;
  sessionsTitle: string;
  sessionsRows: readonly [string, string];
  repertoireTitle: string;
  repertoireSub: string;
}

const EN_COPY: BentoCopy = {
  brand: "Outplay",
  workspaceSub: "Chess Workspace",
  ranges: ["7D", "1M", "3M", "1Y"],
  langTag: "EN",
  trajectoryTitle: "Performance Trajectory",
  trajectoryMeta: "Visual layout prototype",
  trajectoryModes: ["Rapid", "Blitz", "Bullet"],
  balanceTitle: "Play Strength Profile",
  balanceSub: "Control · Tempo · Accuracy",
  balanceRows: ["Precise moves", "Book lines", "Inaccuracies"],
  tierTitle: "Rating Band",
  tierSub: "Peak window",
  volumeTitle: "Match Cadence",
  volumeSub: "Active blocks",
  precisionTitle: "Move Precision",
  precisionSub: "Session baseline",
  sequenceTitle: "Recent Sequence",
  sequenceSub: "Last 6 rounds",
  sessionsTitle: "Recent Sessions",
  sessionsRows: ["Classical Review · Board A", "Opening Study · Line 02"],
  repertoireTitle: "Opening Repertoire",
  repertoireSub: "Study focus",
};

const AR_COPY: BentoCopy = {
  brand: "أوتبلاي",
  workspaceSub: "عالمك للشطرنج",
  ranges: ["٧ أيام", "شهر", "٣ أشهر", "سنة"],
  langTag: "عربي",
  trajectoryTitle: "أداء الشطرنج",
  trajectoryMeta: "نموذج واجهة بصري",
  trajectoryModes: ["رابيد", "بليتز", "بوليت"],
  balanceTitle: "قوة اللعب",
  balanceSub: "التحكم · الإيقاع · الدقة",
  balanceRows: ["نقلات دقيقة", "نقلات نظرية", "أخطاء طفيفة"],
  tierTitle: "التصنيف",
  tierSub: "النطاق المرجعي",
  volumeTitle: "المباريات",
  volumeSub: "توزيع الجلسات",
  precisionTitle: "متوسط الدقة",
  precisionSub: "خط الأساس",
  sequenceTitle: "الأداء الأخير",
  sequenceSub: "آخر ٦ جولات",
  sessionsTitle: "أحدث المباريات",
  sessionsRows: ["مراجعة كلاسيكية · رقعة أ", "دراسة افتتاحية · مسار ٢"],
  repertoireTitle: "أداء الافتتاحيات",
  repertoireSub: "تقدم التدريب",
};

export function OutplayBentoSettledCard({
  slotIndex,
  isRtl = false,
}: {
  slotIndex: number;
  isRtl?: boolean;
}) {
  const c = isRtl ? AR_COPY : EN_COPY;

  switch (slotIndex) {
    case 0:
      return <OutplayBentoHeader />;

    case 1:
      return (
        <div className="ob-card ob-obsidian">
          <div className="ob-head">
            <div>
              <h3 className="ob-card-title">{c.trajectoryTitle}</h3>
              <p className="ob-card-sub">{c.trajectoryMeta}</p>
            </div>
            <div className="ob-legend" aria-hidden="true">
              {c.trajectoryModes.map((mode, idx) => (
                <span key={mode} className="ob-legend-item">
                  <i className={idx === 0 ? "ob-dot-red" : "ob-dot-muted"} />
                  <span>{mode}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="ob-chart-wrap" aria-hidden="true">
            <svg viewBox="0 0 420 120" className="ob-svg" preserveAspectRatio="none">
              <line x1="0" y1="30" x2="420" y2="30" stroke="#1E2028" strokeWidth="1" />
              <line x1="0" y1="65" x2="420" y2="65" stroke="#1E2028" strokeWidth="1" />
              <line x1="0" y1="100" x2="420" y2="100" stroke="#1E2028" strokeWidth="1" />
              <path
                d="M 8 88 C 90 82, 160 72, 230 64 C 300 56, 355 58, 412 44"
                fill="none"
                stroke="#3A3F4B"
                strokeWidth="1.5"
              />
              <path
                d="M 8 74 C 95 62, 175 70, 248 52 C 320 34, 368 42, 412 30"
                fill="none"
                stroke="#717684"
                strokeWidth="1.75"
              />
              <path
                d="M 8 60 C 92 48, 172 52, 244 36 C 316 20, 366 26, 412 18"
                fill="none"
                stroke="#F02D36"
                strokeWidth="2.2"
              />
              <circle cx="244" cy="36" r="3" fill="#F5F5F5" />
              <circle cx="412" cy="18" r="3.5" fill="#F02D36" />
            </svg>
          </div>
        </div>
      );

    case 2:
      return (
        <div className="ob-card ob-graphite">
          <div className="ob-head">
            <div>
              <h3 className="ob-card-title">{c.balanceTitle}</h3>
              <p className="ob-card-sub">{c.balanceSub}</p>
            </div>
            <span className="ob-mono-dash">—</span>
          </div>

          <div className="ob-gauge-wrap" aria-hidden="true">
            <svg viewBox="0 0 180 86" className="ob-gauge-svg">
              <path
                d="M 22 76 A 68 68 0 0 1 158 76"
                fill="none"
                stroke="#262932"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="3 4"
              />
              <path
                d="M 22 76 A 68 68 0 0 1 132 23"
                fill="none"
                stroke="#A1A1AA"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="3 4"
              />
              <path
                d="M 112 12 A 68 68 0 0 1 132 23"
                fill="none"
                stroke="#F02D36"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="ob-bars" aria-hidden="true">
            {c.balanceRows.map((row, idx) => (
              <div key={row} className="ob-bar-row">
                <span className="ob-bar-label">{row}</span>
                <span className="ob-bar-track">
                  <i
                    className={idx === 0 ? "ob-bar-fill-red" : "ob-bar-fill-silver"}
                    style={{ width: idx === 0 ? "68%" : idx === 1 ? "48%" : "24%" }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 3:
      return (
        <div className="ob-card ob-obsidian ob-kpi">
          <div className="ob-kpi-head">
            <h3 className="ob-card-title">{c.tierTitle}</h3>
            <span className="ob-accent-tick" aria-hidden="true" />
          </div>
          <div className="ob-kpi-val ob-mono">—</div>
          <p className="ob-card-sub">{c.tierSub}</p>
        </div>
      );

    case 4:
      return (
        <div className="ob-card ob-graphite ob-kpi">
          <h3 className="ob-card-title">{c.volumeTitle}</h3>
          <div className="ob-kpi-val ob-mono">—</div>
          <div className="ob-dots-grid" aria-hidden="true">
            {Array.from({ length: 10 }, (_, idx) => (
              <i key={idx} className={idx >= 6 ? "ob-pip-on" : "ob-pip"} />
            ))}
          </div>
        </div>
      );

    case 5:
      return (
        <div className="ob-card ob-obsidian ob-kpi">
          <h3 className="ob-card-title">{c.precisionTitle}</h3>
          <div className="ob-kpi-val ob-mono">—</div>
          <div className="ob-bar-track" aria-hidden="true">
            <i className="ob-bar-fill-silver" style={{ width: "62%" }} />
          </div>
        </div>
      );

    case 6:
      return (
        <div className="ob-card ob-graphite ob-kpi">
          <h3 className="ob-card-title">{c.sequenceTitle}</h3>
          <div className="ob-kpi-val ob-mono">—</div>
          <div className="ob-seq-row" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <i
                key={idx}
                className={
                  idx === 2 ? "ob-seq-block ob-seq-red" : idx % 2 === 0 ? "ob-seq-block ob-seq-hi" : "ob-seq-block"
                }
              />
            ))}
          </div>
        </div>
      );

    case 7:
      return (
        <div className="ob-card ob-obsidian ob-bottom">
          <div className="ob-head">
            <h3 className="ob-card-title">{c.sessionsTitle}</h3>
            <span className="ob-mono-dash">—</span>
          </div>
          <div className="ob-session-list">
            {c.sessionsRows.map((row, idx) => (
              <div key={row} className="ob-session-row">
                <span className="ob-session-name">{row}</span>
                <span className="ob-session-line" aria-hidden="true">
                  <i style={{ width: idx === 0 ? "72%" : "54%" }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 8:
    default:
      return (
        <div className="ob-card ob-graphite ob-bottom">
          <div className="ob-head">
            <h3 className="ob-card-title">{c.repertoireTitle}</h3>
            <span className="ob-card-sub">{c.repertoireSub}</span>
          </div>
          <div className="ob-split-track" aria-hidden="true">
            <i className="ob-split-a" style={{ width: "56%" }} />
            <i className="ob-split-b" style={{ width: "26%" }} />
            <i className="ob-split-c" style={{ width: "18%" }} />
          </div>
          <div className="ob-skeleton-line" aria-hidden="true" />
        </div>
      );
  }
}
