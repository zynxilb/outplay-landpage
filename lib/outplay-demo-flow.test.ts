import test from "node:test";
import assert from "node:assert/strict";
import {
  DEMO_INSIGHT_CARDS,
  DEMO_PREVIEW_BADGE,
  DEMO_PREVIEW_DISCLAIMER,
  REGISTRATION_PROTOTYPE_NOTICE,
  SAMPLE_PGN_SNIPPET,
  validatePgnSubmission,
} from "./outplay-demo-flow";

test("validatePgnSubmission rejects empty or whitespace-only input and accepts non-empty PGN", () => {
  assert.ok(validatePgnSubmission("") !== null);
  assert.ok(validatePgnSubmission("   \n\t  ") !== null);
  assert.equal(validatePgnSubmission("1. e4 e5 2. Nf3 Nc6"), null);
  assert.equal(validatePgnSubmission(SAMPLE_PGN_SNIPPET), null);
});

test("DEMO_INSIGHT_CARDS provides exactly four clearly labeled illustrative cards with no engine claims", () => {
  assert.equal(DEMO_INSIGHT_CARDS.length, 4);
  assert.deepEqual(
    DEMO_INSIGHT_CARDS.map((card) => card.category),
    ["Game Overview", "Best Moment", "Critical Mistake", "Improvement Tip"],
  );

  const combinedText = [
    DEMO_PREVIEW_BADGE,
    DEMO_PREVIEW_DISCLAIMER,
    REGISTRATION_PROTOTYPE_NOTICE,
    ...DEMO_INSIGHT_CARDS.flatMap((c) => [c.category, c.headline, c.detail, c.meta]),
  ]
    .join(" ")
    .toLowerCase();

  assert.ok(!combinedText.includes("stockfish"));
  assert.ok(!combinedText.includes("lichess"));
  assert.ok(combinedText.includes("illustrative"));
  assert.ok(combinedText.includes("not generated from your submitted pgn"));
  assert.ok(combinedText.includes("registration is not available in this prototype"));
});
