import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMcpConfigJson,
  clamp01,
  computeScrollTimeline,
  computeTrackScrollProgress,
  computeViewportFit,
  easeInOutCubic,
  easeOutCubic,
  getScrollTopForFraction,
  getWindowScrollTopForTrackFraction,
  STORY_DISTANCE,
  validateWaitlistEmail,
} from "./floo-scroll-math";

test("clamp01 bounds inputs between 0 and 1", () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.5), 1);
});

test("easing curves hit exact endpoints", () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.ok(easeOutCubic(0.5) > 0.5);

  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});

test("computeViewportFit uses native viewport dimensions without CSS zoom across desktop, compact, and mobile", () => {
  const desktop = computeViewportFit(1440, 900);
  assert.equal(desktop.zoom, 1);
  assert.equal(desktop.stageWidth, 1440);
  assert.equal(desktop.stageHeight, 900);
  assert.equal(desktop.bodyHeight, STORY_DISTANCE + 900);
  assert.equal(desktop.stickyTop, 0);
  assert.equal(desktop.isMobile, false);

  const wide = computeViewportFit(1920, 1080);
  assert.equal(wide.zoom, 1);
  assert.equal(wide.stageWidth, 1920);
  assert.equal(wide.stageHeight, 1080);
  assert.equal(wide.isMobile, false);

  const compactDesktop = computeViewportFit(1024, 768);
  assert.equal(compactDesktop.zoom, 1);
  assert.equal(compactDesktop.stageWidth, 1024);
  assert.equal(compactDesktop.stageHeight, 768);
  assert.equal(compactDesktop.isMobile, false);

  const mobile = computeViewportFit(390, 844);
  assert.equal(mobile.zoom, 1);
  assert.equal(mobile.stageWidth, 390);
  assert.equal(mobile.stageHeight, 844);
  assert.equal(mobile.isMobile, true);
  assert.equal(mobile.bodyHeight, STORY_DISTANCE + 844);
});

test("computeTrackScrollProgress and getWindowScrollTopForTrackFraction map track offset to normalized [0, 1] regardless of extra page sections", () => {
  const trackHeight = STORY_DISTANCE + 900;
  assert.equal(computeTrackScrollProgress(0, trackHeight, 900), 0);
  assert.equal(computeTrackScrollProgress(150, trackHeight, 900), 0);
  assert.equal(computeTrackScrollProgress(-1300, trackHeight, 900), 0.5);
  assert.equal(computeTrackScrollProgress(-2600, trackHeight, 900), 1);
  assert.equal(computeTrackScrollProgress(-3400, trackHeight, 900), 1);

  assert.equal(getWindowScrollTopForTrackFraction(0.21, 0, 0, trackHeight, 900), 546);
  // If track starts 600px below document top (currentWindowScrollY=1000, trackTopPx=-400 => docTop=600)
  assert.equal(getWindowScrollTopForTrackFraction(0.5, 1000, -400, trackHeight, 900), 1900);
});

test("computeScrollTimeline transitions smoothly from full-bleed hero to solo chessboard showcase, agents, and integrations", () => {
  const initial = computeScrollTimeline(3, 0, 1440, 900, false);
  assert.equal(initial.heroLeftPx, 0);
  assert.equal(initial.heroRadiusPx, 0);
  assert.equal(initial.heroWidthPx, 1440);
  assert.equal(initial.heroHeightPx, 900);
  assert.equal(initial.h2Visible, false);
  assert.equal(initial.switchProgress, 0);
  assert.equal(initial.chessboardOpacity, 0);
  assert.equal(initial.chessboardVisible, false);
  assert.equal(initial.crmOpacity, 1);
  assert.equal(initial.bentoDeck.idleCount, 9);
  assert.equal(initial.bentoDeck.activeStripNodeCount, 0);

  const midDeal = computeScrollTimeline(3, 0.09, 1440, 900, false);
  assert.ok(midDeal.bentoDeck.flyingCount > 0);
  assert.ok(midDeal.bentoDeck.activeStripNodeCount > 0);

  const soloShowcase = computeScrollTimeline(3, 0.21, 1440, 900, false);
  assert.equal(soloShowcase.chessboardVisible, true);
  assert.equal(soloShowcase.chessboardOpacity, 1);
  assert.equal(soloShowcase.chessboardTranslateYPx, 0);
  assert.equal(soloShowcase.chessboardScale, 1);
  assert.equal(soloShowcase.crmOpacity, 1);
  assert.equal(soloShowcase.bentoDeck.settledCount, 9);
  assert.equal(soloShowcase.bentoDeck.activeStripNodeCount, 0);
  assert.ok(soloShowcase.crmTranslateYPx < -120);
  assert.equal(soloShowcase.h1Lines[0].opacity, 0);
  assert.equal(soloShowcase.cta.opacity, 0);
  assert.equal(soloShowcase.heroLeftPx, 0);

  const soloShowcaseMobile = computeScrollTimeline(3, 0.21, 390, 844, true);
  assert.equal(soloShowcaseMobile.chessboardOpacity, 1);
  assert.equal(soloShowcaseMobile.chessboardTranslateYPx, 0);
  assert.equal(soloShowcaseMobile.crmOpacity, 1);
  assert.equal(soloShowcaseMobile.bentoDeck.settledCount, 9);

  const agentsPhase = computeScrollTimeline(3, 0.69, 1440, 900, false);
  assert.equal(agentsPhase.heroLeftPx, 16);
  assert.equal(agentsPhase.heroHeightPx, agentsPhase.collapsedHeroHeightPx);
  assert.equal(agentsPhase.chessboardOpacity, 0);
  assert.equal(agentsPhase.chessboardVisible, false);
  assert.equal(agentsPhase.crmOpacity, 0);
  assert.equal(agentsPhase.h2Visible, true);
  assert.ok(agentsPhase.glassOpacity > 0.9);
  assert.equal(agentsPhase.gfoundLine2.opacity, 1);
  assert.equal(agentsPhase.switchProgress, 0);

  const integrationsPhase = computeScrollTimeline(3, 0.98, 1440, 900, false);
  assert.equal(integrationsPhase.switchProgress, 1);
  assert.equal(integrationsPhase.glassOpacity, 0);
  assert.ok(integrationsPhase.copyBOpacity > 0.95);
  assert.ok(integrationsPhase.integrationCards.every((c) => c.opacity > 0.9));
  assert.equal(integrationsPhase.aiOpacity, 1);
});

test("getScrollTopForFraction maps normalized progress to scroll pixels", () => {
  assert.equal(getScrollTopForFraction(0.5, 3636, 1036), 1300);
  assert.equal(getScrollTopForFraction(2, 3636, 1036), 2600);
});

test("buildMcpConfigJson emits valid MCP server JSON", () => {
  const parsed = JSON.parse(buildMcpConfigJson("Claude Code"));
  assert.equal(parsed.mcpServers.floo.command, "npx");
  assert.equal(parsed.mcpServers.floo.env.FLOO_AGENT_CLIENT, "claude-code");
});

test("validateWaitlistEmail accepts valid emails and rejects invalid input", () => {
  assert.equal(validateWaitlistEmail(""), "Please enter your work or personal email.");
  assert.ok(validateWaitlistEmail("not-an-email") !== null);
  assert.equal(validateWaitlistEmail("maya@floo.design"), null);
});
