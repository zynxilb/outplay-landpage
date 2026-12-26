import React from "react";

const TIME_PERIODS = ["٧ أيام", "شهر", "٣ أشهر", "سنة"] as const;
const ACTIVE_PERIOD_INDEX = 3;

export function OutplayBentoHeader() {
  return (
    <header
      className="ob-hdr"
      dir="rtl"
      lang="ar"
      data-testid="outplay-bento-header"
      aria-label="Outplay workspace header"
    >
      <div className="ob-hdr-brand-group">
        <span className="ob-hdr-wordmark">أوتبلاي</span>
        <span className="ob-hdr-welcome">مرحباً بك في أوتبلاي – عالمك للشطرنج</span>
      </div>

      <div className="ob-hdr-controls" aria-hidden="true">
        <div className="ob-hdr-pill ob-hdr-periods" data-testid="bento-header-periods">
          {TIME_PERIODS.map((label, idx) => {
            const isActive = idx === ACTIVE_PERIOD_INDEX;
            return (
              <span
                key={label}
                className={isActive ? "ob-hdr-seg ob-hdr-seg-active" : "ob-hdr-seg"}
                data-active={isActive ? "true" : "false"}
              >
                {label}
              </span>
            );
          })}
        </div>

        <div className="ob-hdr-pill ob-hdr-langs" data-testid="bento-header-langs">
          <span className="ob-hdr-seg ob-hdr-seg-en" dir="ltr" data-active="false">
            EN
          </span>
          <span className="ob-hdr-seg ob-hdr-seg-active" data-active="true">
            عربي
          </span>
        </div>

        <span className="ob-hdr-crown" data-testid="bento-header-crown">
          <svg
            className="ob-hdr-crown-svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5.5 16.5L4 7.5l4.8 3.6L12 5.5l3.2 5.6L20 7.5l-1.5 9H5.5z" />
            <path d="M6.5 19.5h11" />
          </svg>
        </span>
      </div>
    </header>
  );
}
