export type DemoFlowStep = "pgn-input" | "demo-results" | "registration-gate";

export interface DemoInsightCard {
  id: "overview" | "best-moment" | "critical-mistake" | "improvement-tip";
  category: string;
  headline: string;
  detail: string;
  meta: string;
}

export const SAMPLE_PGN_SNIPPET = `[Event "Outplay Casual"]
[Site "Local Sample"]
[White "Player A"]
[Black "Player B"]
[Result "1-0"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e6 7. f3 Be7 8. Qd2 O-O 9. O-O-O Nc6 10. g4 Nxd4 11. Bxd4 b5 12. g5 Nd7 13. h4 b4 14. Ne2 a5 15. Kb1 Qc7 16. h5 Ne5 17. Bg2 Nc4 18. Qc1 e5 19. Bf2 a4 20. Nd5 Qd8 21. g6 fxg6 22. hxg6 h6 1-0`;

export const DEMO_PREVIEW_BADGE = "DEMO PREVIEW · Illustrative sample data";

export const DEMO_PREVIEW_DISCLAIMER =
  "These four insights use fixed illustrative sample data for prototype preview only. They are not generated from your submitted PGN or any live chess engine.";

export const REGISTRATION_PROTOTYPE_NOTICE =
  "Prototype notice: Account registration is not available in this prototype. Submitting or viewing this screen does not create an account, sign you in, or store your PGN.";

export const DEMO_INSIGHT_CARDS: readonly DemoInsightCard[] = [
  {
    id: "overview",
    category: "Game Overview",
    headline: "Open Sicilian structure with opposite-side castling",
    detail:
      "Illustrative example showing how Outplay summarizes opening phase structure, pawn-break pace, and endgame transition clarity.",
    meta: "Sample chapter · Opening & middlegame",
  },
  {
    id: "best-moment",
    category: "Best Moment",
    headline: "Central knight outpost stabilized key dark squares",
    detail:
      "Example highlight illustrating how turning points in piece activity and king-safety timing appear in your post-game summary.",
    meta: "Illustrative standout · Move 19 example",
  },
  {
    id: "critical-mistake",
    category: "Critical Mistake",
    headline: "Early flank advance left central counterplay open",
    detail:
      "Sample callout demonstrating how tactical oversights and pawn-structure concessions are surfaced for focused review.",
    meta: "Illustrative inflection · Move 24 example",
  },
  {
    id: "improvement-tip",
    category: "Improvement Tip",
    headline: "Scan opponent pawn breaks before pushing on the wing",
    detail:
      "Before committing to an attack, check whether your center is closed or defended against immediate counter-strikes.",
    meta: "Study habit · Pattern recognition",
  },
];

export function validatePgnSubmission(rawPgn: string): string | null {
  if (!rawPgn.trim()) {
    return "Paste a PGN game notation above (or load the sample PGN) to preview the demo insights.";
  }
  return null;
}
