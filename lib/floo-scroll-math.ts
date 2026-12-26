import {
  computeBentoDeckTimeline,
  type BentoDeckTimeline,
} from "./card-deal-math";

export const DESIGN_WIDTH = 1440;
export const DESIGN_HEIGHT = 1036;
export const STORY_DISTANCE = 2600;
export const INTRO_DURATION_SEC = 2.6;
export const SPLIT_PROGRESS = 0.74;

export type AgentId = "claude" | "cursor" | "openai" | "gemini" | "mcp";
export type TabId = "agents" | "integrations" | "prototype" | "export";

export interface AgentPreset {
  id: AgentId;
  label: string;
  handle: string;
  prompt: string;
  status: string;
  replies: [string, string, string];
  badgeName: string;
}

export const AGENT_PRESETS: Record<AgentId, AgentPreset> = {
  claude: {
    id: "claude",
    label: "Claude Code",
    handle: "@claude",
    prompt: "a checkout like Airbnb's, please.",
    status: "Reading 2 references",
    replies: [
      "Done",
      "3 frames on Page 2: cart, payment and success.",
      "Want the mobile version too?",
    ],
    badgeName: "Claude Code",
  },
  cursor: {
    id: "cursor",
    label: "Cursor",
    handle: "@cursor",
    prompt: "turn the pricing table into 3 responsive cards.",
    status: "Syncing design tokens",
    replies: [
      "Updated",
      "Pro, Team and Enterprise cards aligned on an 8px grid.",
      "Ready to push React + Tailwind code?",
    ],
    badgeName: "Cursor Agent",
  },
  openai: {
    id: "openai",
    label: "Codex",
    handle: "@codex",
    prompt: "add dark surface tokens and check AA contrast.",
    status: "Auditing 14 color pairs",
    replies: [
      "Verified",
      "All headings pass 7.2:1 and buttons pass 4.8:1.",
      "Export CSS variables now?",
    ],
    badgeName: "Codex CLI",
  },
  gemini: {
    id: "gemini",
    label: "Gemini",
    handle: "@gemini",
    prompt: "generate 3 hero variations for mobile viewports.",
    status: "Composing layouts",
    replies: [
      "Ready",
      "Created compact, split and editorial variants at 390px.",
      "Switch preview to mobile frame?",
    ],
    badgeName: "Gemini CLI",
  },
  mcp: {
    id: "mcp",
    label: "MCP Client",
    handle: "@mcp",
    prompt: "pull latest Linear issue FL-204 into a new frame.",
    status: "Fetching Linear spec",
    replies: [
      "Imported",
      "Mapped acceptance criteria into 4 annotated artboards.",
      "Notify #design-ops in Slack?",
    ],
    badgeName: "MCP Server",
  },
};

export interface IntegrationItem {
  id: string;
  name: string;
  detail: string;
  connectedByDefault: boolean;
}

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  { id: "linear", name: "Linear", detail: "2 teams", connectedByDefault: true },
  { id: "slack", name: "Slack", detail: "4 channels", connectedByDefault: true },
  { id: "github", name: "GitHub", detail: "5 repos", connectedByDefault: true },
  { id: "plane", name: "Plane", detail: "3 projects", connectedByDefault: false },
  { id: "websites", name: "Websites", detail: "Live import", connectedByDefault: true },
  { id: "gmail", name: "Gmail", detail: "Comment digests", connectedByDefault: false },
];

export const TAB_SCROLL_FRACTIONS: Record<TabId, number> = {
  agents: 0.69,
  integrations: 0.98,
  prototype: 0.69,
  export: 0.69,
};

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function segmentProgress(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  return clamp01((value - start) / (end - start));
}

export function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(x: number): number {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface ViewportFit {
  zoom: number;
  stageWidth: number;
  stageHeight: number;
  bodyHeight: number;
  stickyTop: number;
  isMobile: boolean;
}

export function computeViewportFit(clientWidth: number, clientHeight: number): ViewportFit {
  const safeW = Math.max(1, clientWidth);
  const safeH = Math.max(1, clientHeight);
  const isMobile = safeW < 768;

  return {
    zoom: 1,
    stageWidth: safeW,
    stageHeight: safeH,
    bodyHeight: STORY_DISTANCE + safeH,
    stickyTop: 0,
    isMobile,
  };
}

export function computeTrackScrollProgress(
  trackTopPx: number,
  trackHeightPx: number,
  stageHeightPx: number,
): number {
  const travel = Math.max(1, trackHeightPx - stageHeightPx);
  return clamp01(-trackTopPx / travel);
}

export function getWindowScrollTopForTrackFraction(
  fraction: number,
  currentWindowScrollY: number,
  trackTopPx: number,
  trackHeightPx: number,
  stageHeightPx: number,
): number {
  const travel = Math.max(1, trackHeightPx - stageHeightPx);
  const trackDocTop = currentWindowScrollY + trackTopPx;
  return Math.max(0, trackDocTop + clamp01(fraction) * travel);
}

export function getScrollTopForFraction(
  fraction: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  const maxScroll = Math.max(1, scrollHeight - clientHeight);
  return clamp01(fraction) * maxScroll;
}

export function buildMcpConfigJson(agentName = "Claude Code"): string {
  return JSON.stringify(
    {
      mcpServers: {
        floo: {
          command: "npx",
          args: ["-y", "@floo-design/mcp-server"],
          env: {
            FLOO_AGENT_CLIENT: agentName.toLowerCase().replace(/\s+/g, "-"),
            FLOO_WORKSPACE: "team-space",
          },
        },
      },
    },
    null,
    2,
  );
}

export function validateWaitlistEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Please enter your work or personal email.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return "Enter a valid email address (for example, maya@studio.com).";
  }
  return null;
}

export interface BlurStyleValues {
  opacity: number;
  blurPx: number;
  translateYPx: number;
}

export function computeBlurValues(
  k: number,
  amount = 14,
  dy = 0,
  opacityScale = 1,
): BlurStyleValues {
  const ck = clamp01(k);
  return {
    opacity: ck * opacityScale,
    blurPx: (1 - ck) * amount,
    translateYPx: (1 - ck) * 10 + dy,
  };
}

export interface RevealValues {
  opacity: number;
  maxHeightPx: number;
  marginTopPx: number;
  blurPx: number;
}

export function computeRevealValues(k: number, hasPreviousSibling: boolean): RevealValues {
  const ck = clamp01(k);
  return {
    opacity: ck,
    maxHeightPx: ck * 44,
    marginTopPx: hasPreviousSibling ? ck * 12 : 0,
    blurPx: (1 - ck) * 4,
  };
}

export interface TimelineFrame {
  heroLeftPx: number;
  heroTopPx: number;
  heroWidthPx: number;
  heroHeightPx: number;
  heroRadiusPx: number;
  collapsedHeroHeightPx: number;
  splitTopPx: number;
  splitHeightPx: number;
  navOpacity: number;
  logoScale: number;
  badge: BlurStyleValues;
  h1Lines: [BlurStyleValues, BlurStyleValues, BlurStyleValues];
  cta: BlurStyleValues;
  crmTranslateYPx: number;
  crmScale: number;
  crmOpacity: number;
  chessboardOpacity: number;
  chessboardTranslateYPx: number;
  chessboardScale: number;
  chessboardVisible: boolean;
  sceneScale: number;
  crmReply1: RevealValues;
  crmReply2: RevealValues;
  spinDeg: number;
  cursorOpacity: number;
  cursorXPx: number;
  cursorYPx: number;
  hintOpacity: number;
  h2Visible: boolean;
  h2Lines: [BlurStyleValues, BlurStyleValues];
  picOpacity: number;
  picBlurPx: number;
  picBrightness: number;
  panelOpacity: number;
  tabsOpacity: number;
  switchProgress: number;
  copyAOpacity: number;
  copyATranslateYPx: number;
  copyABlurPx: number;
  copyBOpacity: number;
  copyBTranslateYPx: number;
  copyBBlurPx: number;
  glassOpacity: number;
  glassTranslateYPx: number;
  glassScale: number;
  glassBlurPx: number;
  gmsg: BlurStyleValues;
  glook: BlurStyleValues;
  gfoundOpacity: number;
  gfoundTranslateYPx: number;
  gfoundLine1: RevealValues;
  gfoundLine2: RevealValues;
  integrationCards: Array<{
    opacity: number;
    translateYPx: number;
    scale: number;
    blurPx: number;
  }>;
  wireOpacity: number;
  wireScaleY: number;
  aiOpacity: number;
  aiTranslateYPx: number;
  aiBlurPx: number;
  bar0WidthPct: number;
  bar0Muted: boolean;
  bar1WidthPct: number;
  rockScale: number;
  bentoDeck: BentoDeckTimeline;
}

export interface TimelineOptions {
  isRtl?: boolean;
  prefersReducedMotion?: boolean;
}

export function computeScrollTimeline(
  t: number,
  s: number,
  stageWidth = DESIGN_WIDTH,
  stageHeight = DESIGN_HEIGHT,
  isMobile = false,
  options: TimelineOptions = {},
): TimelineFrame {
  const grow = easeOutCubic(segmentProgress(t, 0.1, 0.9));
  const collapse = easeInOutCubic(segmentProgress(s, 0.27, 0.37));
  const out = 1 - easeInOutCubic(segmentProgress(s, 0.015, 0.095));
  const lift = -110 * easeInOutCubic(segmentProgress(s, 0, 0.11));

  const insetTarget = isMobile ? 10 : 16;
  const radiusTarget = isMobile ? 22 : 34;
  const collapsedHeroHeightPx = isMobile
    ? Math.round(Math.min(220, stageHeight * 0.26))
    : Math.round(Math.min(348, stageHeight * 0.34));
  const heroInset = insetTarget * collapse;
  const heroRadiusPx = radiusTarget * collapse;
  const heroWidthPx = stageWidth - heroInset * 2;
  const heroHeightPx =
    stageHeight * grow - (stageHeight - collapsedHeroHeightPx) * collapse;
  const splitTopPx = insetTarget + collapsedHeroHeightPx + (isMobile ? 10 : 16);
  const splitHeightPx = Math.max(240, stageHeight - splitTopPx - insetTarget);

  const up = easeOutCubic(segmentProgress(t, 1.3, 2.05));
  const climb = easeInOutCubic(segmentProgress(s, 0.025, 0.135));
  const sink = easeInOutCubic(segmentProgress(s, 0.245, 0.32));
  const climbDistance = isMobile ? stageHeight * 0.145 : stageHeight * 0.185;
  const sinkDistance = isMobile ? stageHeight * 0.26 : stageHeight * 0.34;

  // 3D chessboard remains hidden at s = 0, rises from below once Bento reaches solo-showcase focus,
  // and exits cleanly before the hero folds into the header.
  const boardIn = easeOutCubic(segmentProgress(s, 0.09, 0.19));
  const boardOut = easeInOutCubic(segmentProgress(s, 0.25, 0.315));
  const chessboardOpacity = boardIn * (1 - boardOut);
  const chessboardRisePx = isMobile ? 76 : 120;
  const chessboardSinkPx = isMobile ? 90 : 140;

  const ck = easeInOutCubic(segmentProgress(s, 0.05, 0.16));
  const pk = easeOutCubic(segmentProgress(s, 0.36, 0.43));
  const sw = easeInOutCubic(segmentProgress(s, SPLIT_PROGRESS - 0.035, SPLIT_PROGRESS + 0.035));
  const ak = easeOutCubic(segmentProgress(s, 0.4, 0.46));
  const gk = easeOutCubic(segmentProgress(s, 0.42, 0.48));
  const go = 1 - sw;
  const fk = easeOutCubic(segmentProgress(s, 0.55, 0.59));
  const wk = easeOutCubic(segmentProgress(s, 0.9, 0.94));
  const mk = easeOutCubic(segmentProgress(s, 0.92, 0.98));

  const integrationCards = Array.from({ length: 6 }, (_, i) => {
    const k = easeOutCubic(
      segmentProgress(s, SPLIT_PROGRESS + 0.02 + i * 0.022, SPLIT_PROGRESS + 0.09 + i * 0.022),
    );
    return {
      opacity: k,
      translateYPx: (1 - k) * 14,
      scale: 0.96 + k * 0.04,
      blurPx: (1 - k) * 6,
    };
  });

  return {
    heroLeftPx: heroInset,
    heroTopPx: heroInset,
    heroWidthPx,
    heroHeightPx,
    heroRadiusPx,
    collapsedHeroHeightPx,
    splitTopPx,
    splitHeightPx,
    navOpacity: easeOutCubic(segmentProgress(t, 0.72, 1)),
    logoScale: 0.86 + 0.14 * easeOutCubic(segmentProgress(t, 0.72, 1.15)),
    badge: computeBlurValues(easeOutCubic(segmentProgress(t, 0.95, 1.3)), 14, lift * 1.2, out),
    h1Lines: [
      computeBlurValues(easeOutCubic(segmentProgress(t, 1.1, 1.65)), 14, lift, out),
      computeBlurValues(easeOutCubic(segmentProgress(t, 1.32, 1.87)), 14, lift * 0.9, out),
      computeBlurValues(easeOutCubic(segmentProgress(t, 1.55, 2.1)), 14, lift * 0.8, out),
    ],
    cta: computeBlurValues(easeOutCubic(segmentProgress(t, 1.85, 2.25)), 14, lift * 0.7, out),
    crmTranslateYPx: 150 * (1 - up) - climbDistance * climb + sinkDistance * sink,
    crmScale: 1 + climb * (isMobile ? 0.02 : 0.05),
    crmOpacity: up * (1 - segmentProgress(s, 0.255, 0.315)),
    chessboardOpacity,
    chessboardTranslateYPx: (1 - boardIn) * chessboardRisePx + boardOut * chessboardSinkPx,
    chessboardScale: 0.92 + 0.08 * boardIn - 0.04 * boardOut,
    chessboardVisible: chessboardOpacity > 0.002,
    sceneScale: 1 + (isMobile ? 0.01 : 0.035) * climb * (1 - collapse),
    crmReply1: computeRevealValues(easeOutCubic(segmentProgress(s, 0.07, 0.1)), true),
    crmReply2: computeRevealValues(easeOutCubic(segmentProgress(s, 0.1, 0.13)), true),
    spinDeg: s * 2400,
    cursorOpacity:
      easeOutCubic(segmentProgress(s, 0.04, 0.07)) * (1 - segmentProgress(s, 0.17, 0.2)),
    cursorXPx: 612 - 92 * ck,
    cursorYPx: 40 + 266 * ck,
    hintOpacity: segmentProgress(t, 2.2, 2.6) * (1 - segmentProgress(s, 0, 0.015)),
    h2Visible: s > 0.32,
    h2Lines: [
      computeBlurValues(easeOutCubic(segmentProgress(s, 0.33, 0.38))),
      computeBlurValues(easeOutCubic(segmentProgress(s, 0.35, 0.4))),
    ],
    picOpacity: pk,
    picBlurPx: (1 - pk) * 10,
    picBrightness: 1 + (1 - pk) * 0.25,
    panelOpacity: easeOutCubic(segmentProgress(s, 0.37, 0.43)),
    tabsOpacity: easeOutCubic(segmentProgress(s, 0.38, 0.44)),
    switchProgress: sw,
    copyAOpacity: ak * (1 - sw),
    copyATranslateYPx: (1 - ak) * 10 - sw * 14,
    copyABlurPx: (1 - ak) * 6 + sw * 8,
    copyBOpacity: sw,
    copyBTranslateYPx: (1 - sw) * 14,
    copyBBlurPx: (1 - sw) * 8,
    glassOpacity: gk * go,
    glassTranslateYPx: (1 - gk) * 16,
    glassScale: 0.97 + gk * 0.03 - sw * 0.03,
    glassBlurPx: (1 - gk) * 8 + sw * 8,
    gmsg: computeBlurValues(easeOutCubic(segmentProgress(s, 0.47, 0.51)), 6, -2),
    glook: computeBlurValues(easeOutCubic(segmentProgress(s, 0.51, 0.55)), 6, -4),
    gfoundOpacity: fk,
    gfoundTranslateYPx: (1 - fk) * 8,
    gfoundLine1: computeRevealValues(easeOutCubic(segmentProgress(s, 0.6, 0.64)), true),
    gfoundLine2: computeRevealValues(easeOutCubic(segmentProgress(s, 0.64, 0.68)), true),
    integrationCards,
    wireOpacity: wk,
    wireScaleY: wk,
    aiOpacity: mk,
    aiTranslateYPx: (1 - mk) * 10,
    aiBlurPx: (1 - mk) * 6,
    bar0WidthPct: segmentProgress(s, 0.42, SPLIT_PROGRESS) * 100,
    bar0Muted: sw > 0.5,
    bar1WidthPct: segmentProgress(s, SPLIT_PROGRESS, 1) * 100,
    rockScale: 1 + 0.04 * segmentProgress(s, 0.42, 1),
    bentoDeck: computeBentoDeckTimeline(s, {
      stageWidth,
      stageHeight,
      isMobile,
      isRtl: options.isRtl ?? false,
      prefersReducedMotion: options.prefersReducedMotion ?? false,
    }),
  };
}
