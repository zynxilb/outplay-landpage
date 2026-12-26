import { clamp01, easeInOutCubic, easeOutCubic, segmentProgress } from "./floo-scroll-math";

export const BENTO_CARD_COUNT = 9;
export const DESKTOP_STRIP_COUNT = 24;
export const MOBILE_STRIP_COUNT = 10;
export const MAX_CURL_ANGLE_DEG = 100;

export const CARD_DEAL_START_PROGRESS = 0.008;
export const CARD_DEAL_END_PROGRESS = 0.18;
export const CARD_DEAL_FLIGHT_DURATION = 0.068;

export type CardLifecyclePhase = "idle" | "flying" | "settled";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BentoCardWindow {
  index: number;
  start: number;
  end: number;
  staggerOffset: number;
}

export interface CardDealStripTransform {
  index: number;
  translateXPct: number;
  translateZPx: number;
  rotateYDeg: number;
  lightShade: number;
  highlightAlpha: number;
}

export interface CardDealFrame {
  cardIndex: number;
  startProgress: number;
  endProgress: number;
  staggerOffset: number;
  rawProgress: number;
  easedProgress: number;
  phase: CardLifecyclePhase;
  translateXPx: number;
  translateYPx: number;
  translateZPx: number;
  rotateXDeg: number;
  rotateYDeg: number;
  rotateZDeg: number;
  curlAngleDeg: number;
  lightSweepPct: number;
  lightingIntensity: number;
  opacity: number;
  strips: CardDealStripTransform[];
}

export interface CardDealOptions {
  stageWidth: number;
  stageHeight: number;
  isMobile: boolean;
  isRtl?: boolean;
  prefersReducedMotion?: boolean;
  cardWidthPx?: number;
}

export interface BentoDeckTimeline {
  cards: CardDealFrame[];
  settledCount: number;
  flyingCount: number;
  idleCount: number;
  activeStripNodeCount: number;
}

interface CardTrajectoryPreset {
  p0Factor: Vec3;
  p1Factor: Vec3;
  rot0: Vec3;
  curlScale: number;
}

const CARD_TRAJECTORY_PRESETS: readonly CardTrajectoryPreset[] = [
  // Slot 0: Workspace header bar
  {
    p0Factor: { x: -0.14, y: 0.24, z: -180 },
    p1Factor: { x: -0.04, y: -0.05, z: 55 },
    rot0: { x: 16, y: -14, z: -5 },
    curlScale: 0.85,
  },
  // Slot 1: Primary trajectory card
  {
    p0Factor: { x: -0.22, y: 0.32, z: -260 },
    p1Factor: { x: -0.08, y: -0.08, z: 75 },
    rot0: { x: 22, y: -24, z: -9 },
    curlScale: 1.0,
  },
  // Slot 2: Balance gauge card
  {
    p0Factor: { x: 0.2, y: 0.34, z: -250 },
    p1Factor: { x: 0.09, y: -0.07, z: 70 },
    rot0: { x: 20, y: -20, z: 8 },
    curlScale: 0.96,
  },
  // Slot 3: Mid metric A
  {
    p0Factor: { x: -0.24, y: 0.3, z: -220 },
    p1Factor: { x: -0.1, y: -0.06, z: 65 },
    rot0: { x: 18, y: -22, z: -10 },
    curlScale: 0.92,
  },
  // Slot 4: Mid metric B
  {
    p0Factor: { x: -0.09, y: 0.34, z: -240 },
    p1Factor: { x: -0.03, y: -0.09, z: 80 },
    rot0: { x: 21, y: -18, z: -6 },
    curlScale: 0.95,
  },
  // Slot 5: Mid metric C
  {
    p0Factor: { x: 0.09, y: 0.35, z: -240 },
    p1Factor: { x: 0.04, y: -0.08, z: 82 },
    rot0: { x: 20, y: -21, z: 6 },
    curlScale: 0.95,
  },
  // Slot 6: Mid metric D
  {
    p0Factor: { x: 0.24, y: 0.31, z: -230 },
    p1Factor: { x: 0.11, y: -0.06, z: 68 },
    rot0: { x: 19, y: -24, z: 10 },
    curlScale: 0.92,
  },
  // Slot 7: Bottom sessions card
  {
    p0Factor: { x: -0.18, y: 0.29, z: -270 },
    p1Factor: { x: -0.06, y: -0.07, z: 74 },
    rot0: { x: 22, y: -22, z: -8 },
    curlScale: 1.0,
  },
  // Slot 8: Bottom repertoire card
  {
    p0Factor: { x: 0.18, y: 0.3, z: -270 },
    p1Factor: { x: 0.07, y: -0.07, z: 74 },
    rot0: { x: 22, y: -20, z: 8 },
    curlScale: 1.0,
  },
];

export function getBentoCardWindow(
  index: number,
  totalCount = BENTO_CARD_COUNT,
): BentoCardWindow {
  const safeCount = Math.max(1, totalCount);
  const clampedIdx = Math.max(0, Math.min(safeCount - 1, index));
  const totalSpread = CARD_DEAL_END_PROGRESS - CARD_DEAL_START_PROGRESS - CARD_DEAL_FLIGHT_DURATION;
  const staggerStep = safeCount > 1 ? totalSpread / (safeCount - 1) : 0;
  const staggerOffset = clampedIdx * staggerStep;
  const start = CARD_DEAL_START_PROGRESS + staggerOffset;
  const end = start + CARD_DEAL_FLIGHT_DURATION;

  return {
    index: clampedIdx,
    start,
    end,
    staggerOffset,
  };
}

export function computeQuadraticBezier3D(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const u = clamp01(t);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const mid = 2 * inv * u;
  const u2 = u * u;

  return {
    x: inv2 * p0.x + mid * p1.x + u2 * p2.x,
    y: inv2 * p0.y + mid * p1.y + u2 * p2.y,
    z: inv2 * p0.z + mid * p1.z + u2 * p2.z,
  };
}

export function computeCurlAngleDeg(
  flightProgress: number,
  maxCurlDeg = MAX_CURL_ANGLE_DEG,
): number {
  const u = clamp01(flightProgress);
  if (u >= 1) return 0;
  // Begins pre-curled on entry, peaks at 100deg mid-arc, and flattens to exact 0deg on settle.
  const envelope = Math.sin(Math.PI * (0.15 + 0.85 * u));
  return Math.max(0, maxCurlDeg * envelope);
}

export function computeStripCurlKinematics(
  stripCount: number,
  curlAngleDeg: number,
  cardWidthPx: number,
  isRtl = false,
  lightSweepRatio = 0.5,
): CardDealStripTransform[] {
  const count = Math.max(1, Math.round(stripCount));
  const safeWidthPx = Math.max(40, cardWidthPx);
  const ds = 1 / count;
  const totalCurlRad = (Math.max(0, curlAngleDeg) * Math.PI) / 180;
  const rtlSign = isRtl ? -1 : 1;

  // Weight curvature progressively toward the trailing/inner edge so the leading edge stays crisp.
  const weights: number[] = [];
  let weightSum = 0;
  for (let i = 0; i < count; i++) {
    const w = Math.pow((i + 0.5) / count, 1.35);
    weights.push(w);
    weightSum += w;
  }

  const strips: CardDealStripTransform[] = [];
  let theta = 0;
  let arcX = 0;
  let arcZ = 0;

  for (let i = 0; i < count; i++) {
    const dTheta = weightSum > 0 ? totalCurlRad * (weights[i] / weightSum) : 0;
    const stripRatio = (i + 0.5) / count;
    const distFromSweep = Math.abs(stripRatio - clamp01(lightSweepRatio));
    const sweepHighlight = Math.max(0, 1 - distFromSweep * 3.4);

    // Normal facing toward camera: cos(theta), directional tilt along X: sin(theta)
    const normalLight = 0.72 + 0.28 * Math.cos(theta) + 0.22 * Math.sin(theta);
    const highlightAlpha =
      totalCurlRad > 0.001
        ? clamp01(0.18 * Math.sin(theta * 1.1) + 0.24 * sweepHighlight * Math.min(1, totalCurlRad / 0.8))
        : 0;

    const angleDeg = (theta * 180) / Math.PI;
    strips.push({
      index: i,
      // Percent relative to one strip's own width (100% / count)
      translateXPct: arcX === 0 ? 0 : rtlSign * arcX * count * 100,
      translateZPx: arcZ === 0 ? 0 : arcZ * safeWidthPx,
      rotateYDeg: angleDeg === 0 ? 0 : (isRtl ? 1 : -1) * angleDeg,
      lightShade: clamp01(normalLight * 0.85),
      highlightAlpha,
    });

    arcX += ds * Math.cos(theta);
    arcZ += ds * Math.sin(theta);
    theta += dTheta;
  }

  return strips;
}

export function computeCardDealFrame(
  index: number,
  scrollProgress: number,
  options: CardDealOptions,
): CardDealFrame {
  const {
    stageWidth,
    stageHeight,
    isMobile,
    isRtl = false,
    prefersReducedMotion = false,
    cardWidthPx,
  } = options;

  const win = getBentoCardWindow(index, BENTO_CARD_COUNT);

  if (prefersReducedMotion) {
    return {
      cardIndex: win.index,
      startProgress: win.start,
      endProgress: win.end,
      staggerOffset: win.staggerOffset,
      rawProgress: 1,
      easedProgress: 1,
      phase: "settled",
      translateXPx: 0,
      translateYPx: 0,
      translateZPx: 0,
      rotateXDeg: 0,
      rotateYDeg: 0,
      rotateZDeg: 0,
      curlAngleDeg: 0,
      lightSweepPct: 100,
      lightingIntensity: 0,
      opacity: 1,
      strips: [],
    };
  }

  const rawProgress = segmentProgress(scrollProgress, win.start, win.end);

  if (rawProgress <= 0) {
    const preset = CARD_TRAJECTORY_PRESETS[win.index % CARD_TRAJECTORY_PRESETS.length];
    const dirSign = isRtl ? -1 : 1;
    const xScale = Math.min(stageWidth, isMobile ? 420 : 1280);
    const yScale = Math.min(stageHeight, isMobile ? 680 : 900);
    return {
      cardIndex: win.index,
      startProgress: win.start,
      endProgress: win.end,
      staggerOffset: win.staggerOffset,
      rawProgress: 0,
      easedProgress: 0,
      phase: "idle",
      translateXPx: preset.p0Factor.x * xScale * dirSign,
      translateYPx: preset.p0Factor.y * yScale,
      translateZPx: preset.p0Factor.z * (isMobile ? 0.65 : 1),
      rotateXDeg: preset.rot0.x,
      rotateYDeg: preset.rot0.y * dirSign,
      rotateZDeg: preset.rot0.z * dirSign,
      curlAngleDeg: computeCurlAngleDeg(0, MAX_CURL_ANGLE_DEG * preset.curlScale),
      lightSweepPct: 0,
      lightingIntensity: 0,
      opacity: 0,
      strips: [],
    };
  }

  if (rawProgress >= 1) {
    return {
      cardIndex: win.index,
      startProgress: win.start,
      endProgress: win.end,
      staggerOffset: win.staggerOffset,
      rawProgress: 1,
      easedProgress: 1,
      phase: "settled",
      translateXPx: 0,
      translateYPx: 0,
      translateZPx: 0,
      rotateXDeg: 0,
      rotateYDeg: 0,
      rotateZDeg: 0,
      curlAngleDeg: 0,
      lightSweepPct: 100,
      lightingIntensity: 0,
      opacity: 1,
      strips: [],
    };
  }

  const preset = CARD_TRAJECTORY_PRESETS[win.index % CARD_TRAJECTORY_PRESETS.length];
  const dirSign = isRtl ? -1 : 1;
  const xScale = Math.min(stageWidth, isMobile ? 420 : 1280);
  const yScale = Math.min(stageHeight, isMobile ? 680 : 900);
  const zScale = isMobile ? 0.65 : 1;

  const p0: Vec3 = {
    x: preset.p0Factor.x * xScale * dirSign,
    y: preset.p0Factor.y * yScale,
    z: preset.p0Factor.z * zScale,
  };
  const p1: Vec3 = {
    x: preset.p1Factor.x * xScale * dirSign,
    y: preset.p1Factor.y * yScale,
    z: preset.p1Factor.z * zScale,
  };
  const p2: Vec3 = { x: 0, y: 0, z: 0 };

  const easedProgress = easeInOutCubic(rawProgress);
  const pos = computeQuadraticBezier3D(p0, p1, p2, easedProgress);
  const rotEase = 1 - easeOutCubic(rawProgress);

  const curlAngleDeg = computeCurlAngleDeg(
    rawProgress,
    MAX_CURL_ANGLE_DEG * preset.curlScale * (isMobile ? 0.78 : 1),
  );
  const stripCount = isMobile ? MOBILE_STRIP_COUNT : DESKTOP_STRIP_COUNT;
  const nominalCardWidth = cardWidthPx ?? (isMobile ? Math.min(340, stageWidth - 28) : 320);
  const lightingIntensity = Math.sin(Math.PI * rawProgress);
  const lightSweepRatio = clamp01(rawProgress * 1.15 - 0.08);

  return {
    cardIndex: win.index,
    startProgress: win.start,
    endProgress: win.end,
    staggerOffset: win.staggerOffset,
    rawProgress,
    easedProgress,
    phase: "flying",
    translateXPx: pos.x,
    translateYPx: pos.y,
    translateZPx: pos.z,
    rotateXDeg: preset.rot0.x * rotEase,
    rotateYDeg: preset.rot0.y * rotEase * dirSign,
    rotateZDeg: preset.rot0.z * rotEase * dirSign,
    curlAngleDeg,
    lightSweepPct: lightSweepRatio * 100,
    lightingIntensity,
    opacity: easeOutCubic(clamp01(rawProgress * 4.2)),
    strips: computeStripCurlKinematics(
      stripCount,
      curlAngleDeg,
      nominalCardWidth,
      isRtl,
      lightSweepRatio,
    ),
  };
}

export function computeBentoDeckTimeline(
  scrollProgress: number,
  options: CardDealOptions,
): BentoDeckTimeline {
  const cards: CardDealFrame[] = [];
  let settledCount = 0;
  let flyingCount = 0;
  let idleCount = 0;
  let activeStripNodeCount = 0;

  for (let i = 0; i < BENTO_CARD_COUNT; i++) {
    const frame = computeCardDealFrame(i, scrollProgress, options);
    cards.push(frame);
    if (frame.phase === "settled") {
      settledCount++;
    } else if (frame.phase === "flying") {
      flyingCount++;
      activeStripNodeCount += frame.strips.length;
    } else {
      idleCount++;
    }
  }

  return {
    cards,
    settledCount,
    flyingCount,
    idleCount,
    activeStripNodeCount,
  };
}
