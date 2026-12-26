import React, {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CardDealFrame, CardLifecyclePhase } from "@/lib/card-deal-math";

export interface CardDealSlotHandle {
  applyFrame: (frame: CardDealFrame) => void;
  measureWidthPx: () => number;
}

export interface CardDealSlotProps {
  slotIndex: number;
  className?: string;
  isRtl?: boolean;
  accentTint?: "obsidian" | "graphite" | "red";
  children: React.ReactNode;
}

interface RenderSliceState {
  phase: CardLifecyclePhase;
  stripCount: number;
}

export const CardDealSlot = forwardRef<CardDealSlotHandle, CardDealSlotProps>(
  function CardDealSlot(
    { slotIndex, className = "", isRtl = false, accentTint = "obsidian", children },
    ref,
  ) {
    const slotRef = useRef<HTMLDivElement>(null);
    const proxyRef = useRef<HTMLDivElement>(null);
    const settledRef = useRef<HTMLDivElement>(null);
    const stripRefs = useRef<Array<HTMLDivElement | null>>([]);
    const sheenRefs = useRef<Array<HTMLDivElement | null>>([]);

    const phaseRef = useRef<CardLifecyclePhase>("idle");
    const stripCountRef = useRef<number>(0);
    const latestFrameRef = useRef<CardDealFrame | null>(null);
    const cachedWidthRef = useRef<number>(320);

    const [renderSlice, setRenderSlice] = useState<RenderSliceState>({
      phase: "idle",
      stripCount: 0,
    });

    useLayoutEffect(() => {
      const slotNode = slotRef.current;
      if (!slotNode) return;
      cachedWidthRef.current = slotNode.clientWidth || 320;
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect?.width;
        if (w && w > 0) cachedWidthRef.current = w;
      });
      ro.observe(slotNode);
      return () => ro.disconnect();
    }, []);

    const paintFrameToDom = (frame: CardDealFrame) => {
      const settledNode = settledRef.current;
      const proxyNode = proxyRef.current;

      if (settledNode) {
        if (frame.phase === "settled") {
          settledNode.style.opacity = "1";
          settledNode.style.visibility = "visible";
          settledNode.style.pointerEvents = "auto";
          settledNode.style.transform = "none";
          settledNode.style.willChange = "auto";
        } else {
          settledNode.style.opacity = "0";
          settledNode.style.visibility = "hidden";
          settledNode.style.pointerEvents = "none";
          settledNode.style.willChange = "auto";
        }
      }

      if (proxyNode) {
        if (frame.phase === "flying") {
          proxyNode.style.opacity = frame.opacity.toFixed(3);
          proxyNode.style.transform = `translate3d(${frame.translateXPx.toFixed(1)}px, ${frame.translateYPx.toFixed(1)}px, ${frame.translateZPx.toFixed(1)}px) rotateX(${frame.rotateXDeg.toFixed(2)}deg) rotateY(${frame.rotateYDeg.toFixed(2)}deg) rotateZ(${frame.rotateZDeg.toFixed(2)}deg)`;
          proxyNode.style.willChange = "transform, opacity";

          const widthScale = Math.min(1.2, Math.max(0.55, cachedWidthRef.current / 320));
          const count = frame.strips.length;
          for (let i = 0; i < count; i++) {
            const stripEl = stripRefs.current[i];
            const sheenEl = sheenRefs.current[i];
            const strip = frame.strips[i];
            if (!stripEl || !strip) continue;

            const scaledZ = strip.translateZPx * widthScale;
            stripEl.style.transform = `translate3d(${strip.translateXPct.toFixed(2)}%, 0px, ${scaledZ.toFixed(1)}px) rotateY(${strip.rotateYDeg.toFixed(2)}deg)`;
            if (sheenEl) {
              const boostedAlpha = Math.min(0.85, strip.highlightAlpha * 1.65 + (strip.lightShade - 0.65) * 0.28);
              sheenEl.style.opacity = Math.max(0, boostedAlpha).toFixed(3);
            }
          }
        } else {
          proxyNode.style.willChange = "auto";
        }
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        applyFrame(frame: CardDealFrame) {
          latestFrameRef.current = frame;
          const nextStripCount = frame.phase === "flying" ? frame.strips.length : 0;

          if (
            frame.phase !== phaseRef.current ||
            nextStripCount !== stripCountRef.current
          ) {
            phaseRef.current = frame.phase;
            stripCountRef.current = nextStripCount;
            setRenderSlice({ phase: frame.phase, stripCount: nextStripCount });
          }

          paintFrameToDom(frame);
        },
        measureWidthPx() {
          return cachedWidthRef.current;
        },
      }),
      [],
    );

    useLayoutEffect(() => {
      if (latestFrameRef.current) {
        paintFrameToDom(latestFrameRef.current);
      }
    }, [renderSlice.phase, renderSlice.stripCount, isRtl]);

    const { phase, stripCount } = renderSlice;
    const isFlying = phase === "flying" && stripCount > 0;
    const isSettled = phase === "settled";
    const stripWidthCss = stripCount > 0 ? `calc(100% / ${stripCount} + 0.8px)` : "0px";
    const stripOrigin = isRtl ? "100% 50%" : "0% 50%";

    const baseSurface =
      accentTint === "graphite"
        ? "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.06) 18%, transparent 18.5%, transparent 62%, rgba(255,255,255,0.025) 62.5%, transparent 72%), linear-gradient(165deg, #1E222E 0%, #11131A 56%, #0B0C10 100%)"
        : accentTint === "red"
          ? "linear-gradient(180deg, rgba(240,45,54,0.12) 0%, rgba(255,255,255,0.04) 20%, transparent 20.5%, transparent 66%, rgba(240,45,54,0.08) 66.5%, transparent 75%), linear-gradient(165deg, #191B24 0%, #0E1016 58%, #08090C 100%)"
          : "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.04) 18%, transparent 18.5%, transparent 64%, rgba(255,255,255,0.025) 64.5%, transparent 74%), linear-gradient(165deg, #181B25 0%, #0E1015 58%, #08090C 100%)";

    return (
      <div
        ref={slotRef}
        className={`cd-slot ${className}`}
        data-card-slot={slotIndex}
        data-deal-phase={phase}
      >
        {/* Settled single-instance Outplay component layer */}
        <div
          ref={settledRef}
          className="cd-settled-layer"
          aria-hidden={!isSettled}
          inert={!isSettled}
          style={{
            opacity: isSettled ? 1 : 0,
            visibility: isSettled ? "visible" : "hidden",
            pointerEvents: isSettled ? "auto" : "none",
          }}
        >
          {children}
        </div>

        {/* Transient decorative strip flight proxy — unmounted completely when idle or settled */}
        {isFlying ? (
          <div
            ref={proxyRef}
            className="cd-flight-proxy"
            data-testid={`card-deal-proxy-${slotIndex}`}
            aria-hidden="true"
          >
            {Array.from({ length: stripCount }, (_, i) => {
              const isLeading = i === 0;
              const isTrailing = i === stripCount - 1;
              const showRedEdge = accentTint === "red" && i <= 2;

              return (
                <div
                  key={i}
                  ref={(node) => {
                    stripRefs.current[i] = node;
                  }}
                  className="cd-strip"
                  data-cd-strip={i}
                  style={{
                    width: stripWidthCss,
                    transformOrigin: stripOrigin,
                    background: baseSurface,
                    borderTop: "1px solid rgba(255, 255, 255, 0.16)",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                    borderInlineStart: isLeading
                      ? `1px solid ${showRedEdge ? "rgba(240, 45, 54, 0.78)" : "rgba(255, 255, 255, 0.22)"}`
                      : "none",
                    borderInlineEnd: isTrailing ? "1px solid rgba(255, 255, 255, 0.18)" : "none",
                    borderStartStartRadius: isLeading ? "12px" : "0px",
                    borderEndStartRadius: isLeading ? "12px" : "0px",
                    borderStartEndRadius: isTrailing ? "12px" : "0px",
                    borderEndEndRadius: isTrailing ? "12px" : "0px",
                  }}
                >
                  <div
                    ref={(node) => {
                      sheenRefs.current[i] = node;
                    }}
                    className="cd-strip-sheen"
                    style={{
                      background: showRedEdge
                        ? "linear-gradient(180deg, rgba(240,45,54,0.34) 0%, rgba(255,255,255,0.12) 48%, rgba(0,0,0,0.32) 100%)"
                        : "linear-gradient(180deg, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.1) 48%, rgba(0,0,0,0.34) 100%)",
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  },
);
