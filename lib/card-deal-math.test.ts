import test from "node:test";
import assert from "node:assert/strict";
import {
  BENTO_CARD_COUNT,
  CARD_DEAL_END_PROGRESS,
  computeBentoDeckTimeline,
  computeCardDealFrame,
  computeCurlAngleDeg,
  computeQuadraticBezier3D,
  computeStripCurlKinematics,
  DESKTOP_STRIP_COUNT,
  getBentoCardWindow,
  MAX_CURL_ANGLE_DEG,
  MOBILE_STRIP_COUNT,
} from "./card-deal-math";

test("computeQuadraticBezier3D hits exact endpoints and curves at midpoint", () => {
  const p0 = { x: -200, y: 300, z: -260 };
  const p1 = { x: -80, y: -90, z: 80 };
  const p2 = { x: 0, y: 0, z: 0 };

  assert.deepEqual(computeQuadraticBezier3D(p0, p1, p2, 0), p0);
  assert.deepEqual(computeQuadraticBezier3D(p0, p1, p2, 1), p2);

  const mid = computeQuadraticBezier3D(p0, p1, p2, 0.5);
  assert.equal(mid.x, 0.25 * p0.x + 0.5 * p1.x);
  assert.equal(mid.z, 0.25 * p0.z + 0.5 * p1.z);
  assert.ok(mid.z > p0.z);
});

test("computeCurlAngleDeg and computeStripCurlKinematics satisfy flat and curled endpoints", () => {
  const preCurl = computeCurlAngleDeg(0, MAX_CURL_ANGLE_DEG);
  assert.ok(preCurl > 35 && preCurl < 60);

  const peakCurl = computeCurlAngleDeg(0.41, MAX_CURL_ANGLE_DEG);
  assert.ok(peakCurl > 98);

  const flatCurl = computeCurlAngleDeg(1, MAX_CURL_ANGLE_DEG);
  assert.equal(flatCurl, 0);

  const flatStrips = computeStripCurlKinematics(DESKTOP_STRIP_COUNT, 0, 320, false, 1);
  assert.equal(flatStrips.length, DESKTOP_STRIP_COUNT);
  flatStrips.forEach((strip, idx) => {
    assert.equal(strip.rotateYDeg, 0);
    assert.equal(strip.translateZPx, 0);
    assert.ok(Math.abs(strip.translateXPct - idx * 100) < 1e-6);
    assert.equal(strip.highlightAlpha, 0);
  });

  const curledLtr = computeStripCurlKinematics(DESKTOP_STRIP_COUNT, 100, 320, false, 0.5);
  const curledRtl = computeStripCurlKinematics(DESKTOP_STRIP_COUNT, 100, 320, true, 0.5);
  assert.equal(curledLtr[0].rotateYDeg, 0);
  assert.ok(curledLtr[DESKTOP_STRIP_COUNT - 1].rotateYDeg < -70);
  assert.ok(curledRtl[DESKTOP_STRIP_COUNT - 1].rotateYDeg > 70);
  assert.ok(curledLtr[DESKTOP_STRIP_COUNT - 1].translateZPx > 0);
  assert.ok(curledRtl[DESKTOP_STRIP_COUNT - 1].translateXPct < 0);
});

test("stagger ordering is strictly sequential and settles completely before solo showcase peak (0.21)", () => {
  let prevStart = -1;
  for (let i = 0; i < BENTO_CARD_COUNT; i++) {
    const win = getBentoCardWindow(i);
    assert.ok(win.start > prevStart);
    assert.ok(win.end <= CARD_DEAL_END_PROGRESS + 1e-9);
    assert.ok(win.end < 0.21);
    prevStart = win.start;
  }
});

test("card lifecycle transitions idle -> flying -> settled and supports reverse scrolling", () => {
  const opts = { stageWidth: 1440, stageHeight: 900, isMobile: false };

  const atZero = computeCardDealFrame(4, 0, opts);
  assert.equal(atZero.phase, "idle");
  assert.equal(atZero.opacity, 0);
  assert.equal(atZero.strips.length, 0);

  const midWindow = getBentoCardWindow(4);
  const midS = (midWindow.start + midWindow.end) / 2;
  const inFlight = computeCardDealFrame(4, midS, opts);
  assert.equal(inFlight.phase, "flying");
  assert.ok(inFlight.opacity > 0 && inFlight.opacity <= 1);
  assert.equal(inFlight.strips.length, DESKTOP_STRIP_COUNT);
  assert.ok(inFlight.curlAngleDeg > 50);

  const settled = computeCardDealFrame(4, 0.21, opts);
  assert.equal(settled.phase, "settled");
  assert.equal(settled.translateXPx, 0);
  assert.equal(settled.translateYPx, 0);
  assert.equal(settled.translateZPx, 0);
  assert.equal(settled.rotateXDeg, 0);
  assert.equal(settled.rotateYDeg, 0);
  assert.equal(settled.rotateZDeg, 0);
  assert.equal(settled.curlAngleDeg, 0);
  assert.equal(settled.strips.length, 0);

  // Reverse scroll deterministically returns to flying and idle
  const reverseFlight = computeCardDealFrame(4, midS, opts);
  assert.equal(reverseFlight.phase, "flying");
  assert.equal(reverseFlight.strips.length, DESKTOP_STRIP_COUNT);

  const reverseIdle = computeCardDealFrame(4, 0, opts);
  assert.equal(reverseIdle.phase, "idle");
  assert.equal(reverseIdle.strips.length, 0);
});

test("mobile uses reduced strip count and deck timeline has 0 strips once settled", () => {
  const midDeckDesktop = computeBentoDeckTimeline(0.09, {
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
  });
  assert.ok(midDeckDesktop.flyingCount > 0);
  assert.ok(midDeckDesktop.activeStripNodeCount > 0);

  const midDeckMobile = computeBentoDeckTimeline(0.09, {
    stageWidth: 390,
    stageHeight: 844,
    isMobile: true,
  });
  assert.ok(midDeckMobile.flyingCount > 0);
  const sampleMobileFlying = midDeckMobile.cards.find((c) => c.phase === "flying");
  assert.equal(sampleMobileFlying?.strips.length, MOBILE_STRIP_COUNT);

  const settledDeck = computeBentoDeckTimeline(0.21, {
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
  });
  assert.equal(settledDeck.settledCount, BENTO_CARD_COUNT);
  assert.equal(settledDeck.flyingCount, 0);
  assert.equal(settledDeck.activeStripNodeCount, 0);
});

test("RTL mirrors trajectory and curl direction without changing settle endpoints", () => {
  const midWindow = getBentoCardWindow(1);
  const midS = midWindow.start + (midWindow.end - midWindow.start) * 0.35;

  const ltr = computeCardDealFrame(1, midS, {
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
    isRtl: false,
  });
  const rtl = computeCardDealFrame(1, midS, {
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
    isRtl: true,
  });

  assert.equal(Math.sign(ltr.translateXPx), -Math.sign(rtl.translateXPx));
  assert.equal(Math.sign(ltr.rotateYDeg), -Math.sign(rtl.rotateYDeg));
  assert.equal(Math.sign(ltr.rotateZDeg), -Math.sign(rtl.rotateZDeg));
  assert.equal(ltr.strips[DESKTOP_STRIP_COUNT - 1].rotateYDeg < 0, true);
  assert.equal(rtl.strips[DESKTOP_STRIP_COUNT - 1].rotateYDeg > 0, true);
});

test("reduced motion skips flight strips and renders settled deck immediately", () => {
  const deck = computeBentoDeckTimeline(0, {
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
    prefersReducedMotion: true,
  });
  assert.equal(deck.settledCount, BENTO_CARD_COUNT);
  assert.equal(deck.flyingCount, 0);
  assert.equal(deck.activeStripNodeCount, 0);
  deck.cards.forEach((card) => {
    assert.equal(card.phase, "settled");
    assert.equal(card.opacity, 1);
    assert.equal(card.translateZPx, 0);
    assert.equal(card.strips.length, 0);
  });
});
