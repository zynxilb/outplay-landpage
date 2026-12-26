import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Globe,
  LayoutGrid,
  Loader2,
  Mail,
  MessageSquare,
  Sparkles,
  User,
} from "lucide-react";
import {
  AGENT_PRESETS,
  buildMcpConfigJson,
  clamp01,
  computeScrollTimeline,
  computeTrackScrollProgress,
  computeViewportFit,
  getWindowScrollTopForTrackFraction,
  INITIAL_INTEGRATIONS,
  INTRO_DURATION_SEC,
  SPLIT_PROGRESS,
  STORY_DISTANCE,
  TAB_SCROLL_FRACTIONS,
  type AgentId,
  type TabId,
} from "@/lib/floo-scroll-math";
import { BrandGlyph } from "@/components/ui/floo-icons";
import { OutplayChessboard3D } from "@/components/ui/outplay-chessboard-3d";
import { CardDealSlot, type CardDealSlotHandle } from "@/components/ui/card-deal-slot";
import {
  OUTPLAY_BENTO_SLOTS,
  OutplayBentoSettledCard,
} from "@/components/ui/outplay-bento-cards";
import {
  IntegrationsModal,
  McpConfigModal,
  WaitlistModal,
} from "@/components/ui/floo-dialogs";

/**
 * Outplay landing scroll stage: pure black editorial hero that folds into
 * a header on scroll while keeping the scroll story and canvas mechanics intact.
 */
export interface FlooLandingScrollProps {
  className?: string;
  dir?: "ltr" | "rtl";
}

const ROCK_IMAGE = "/src/assets/images/coastal_rock_cliff_1797672875522.jpg";
const AVATAR_MAYA = "/src/assets/images/avatar_maya_1797672877511.jpg";

// Organic foreground cliff ledge mask inside the right showcase card.
const ROCK_FG_MASK_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 698 301' preserveAspectRatio='none'>
    <path d='M0,195 Q95,148 190,175 T415,165 T698,132 L698,301 L0,301 Z' fill='black'/>
  </svg>`,
)}")`;

const SCOPED_CSS = `
.fld{--ink:#141414;--btn:#1e1e1e;--olive:#8fa17f;--olive-d:#627e4a;--green:#7d8954;--red:#9b4a4a;--blue:#91ace9;--blue-bg:#e7f0fc;--claude:#d97757}
.fld *{box-sizing:border-box}
.fld{position:relative;width:100%;overflow-x:clip;background:#fdfdfd}
.fld-body{width:100%;min-height:calc(${STORY_DISTANCE}px + 100svh);margin:0;position:relative;font-family:'DM Sans',system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;letter-spacing:-.01em;background:#fdfdfd}
.fld .stage{position:sticky;top:0;width:100%;height:100svh;overflow:hidden}
.fld svg.i{width:1em;height:1em;fill:currentColor;display:block}
.fld .serif{font-family:'Fraunces',Georgia,serif;font-variation-settings:'opsz' 72;font-weight:450;letter-spacing:-.04em}
.fld .nav{position:absolute;inset:0 0 auto 0;height:110px;z-index:5}
.fld .logo{position:absolute;left:44px;top:39px;display:flex;align-items:center;color:#F5F5F5;text-decoration:none;background:transparent;border:0;padding:0;cursor:pointer}
.fld .outplay-wm{font-size:24px;font-weight:500;letter-spacing:-.04em;color:#F5F5F5;line-height:1}
.fld .pill{position:absolute;left:50%;transform:translateX(-50%);top:26px;height:56px;padding:4px;display:flex;gap:5px;background:#0A0A0A;border:1px solid #262626;border-radius:13px}
.fld .pb{width:46px;height:46px;border-radius:10px;display:grid;place-items:center;font-size:14px;color:#A1A1AA;cursor:pointer;transition:background .2s,color .2s;border:0;background:transparent}
.fld .pb:hover{background:#161616;color:#F5F5F5}
.fld .pb.on{background:#F02D36;color:#F5F5F5;font-size:18px}
.fld .pb.soft{background:#141414}
.fld .wl{position:absolute;right:44px;top:30px;width:125px;height:48px;border-radius:7px;background:#0A0A0A;border:1px solid #262626;display:grid;place-items:center;font-size:12.5px;font-weight:500;color:#F5F5F5;cursor:pointer;transition:background .2s,border-color .2s}
.fld .wl:hover{background:#161616;border-color:#3a3a3a}
.fld .msg{position:absolute;background:#f4f4f4;border-radius:9px;padding:9px 11px;letter-spacing:0}
.fld .msg .t{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:600}
.fld .msg .t span{font-weight:400;color:#8e8e8e;font-size:8.5px}
.fld .msg .t svg{margin-left:auto;width:11px;height:11px;color:#9aa3b5}
.fld .msg p{font-size:10px;margin-top:5px;color:#262626;letter-spacing:0}
.fld .msg p b{font-weight:500;color:#3b55f0}
.fld .lookup{position:absolute;display:flex;align-items:center;gap:4px;height:19px;padding:0 7px;border-radius:9px;background:#fbfdfb;color:#627e4a;font-size:8.5px;box-shadow:0 0 0 1px #f0f3ec;white-space:nowrap;letter-spacing:0}
.fld .lookup svg{width:9px;height:9px;color:#7f9a57}
.fld .found{position:absolute;font-size:10px;color:#4a4a4a;background:#fff;border-radius:9px;padding:9px 11px;line-height:1.4;letter-spacing:0}
.fld .found p{overflow:hidden;margin:0}
.fld .found p+p{margin-top:12px}
.fld .hero{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:0;overflow:hidden;background:#000000;z-index:2}
.fld .scene{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:50% 100%}
.fld .mono{font-family:'JetBrains Mono',monospace;font-size:10px;color:#A1A1AA;letter-spacing:0}
.fld .h1{position:absolute;left:0;right:0;top:9.5%;text-align:center;font-size:74px;line-height:78px;color:#F5F5F5;z-index:4;margin:0}
.fld .h1 span,.fld .h2 span{display:block}
.fld .hero-desc{position:absolute;left:0;right:0;margin:0 auto;top:calc(9.5% + 166px);max-width:560px;padding:0 24px;text-align:center;font-size:18px;line-height:1.55;color:#A1A1AA;letter-spacing:-.01em;z-index:4}
.fld .cta{position:absolute;left:0;right:0;margin:0 auto;top:calc(9.5% + 236px);width:max-content;min-width:176px;padding:0 28px;height:56px;border-radius:9px;background:#F5F5F5;color:#000000;display:grid;place-items:center;font-size:14.5px;font-weight:600;z-index:4;cursor:pointer;border:1px solid #262626;transition:background .2s,color .2s,border-color .2s}
.fld .cta:hover{background:#FFFFFF;border-color:#F02D36}
.fld .h2{position:absolute;left:0;right:0;top:43%;text-align:center;font-size:48px;line-height:50px;color:#F5F5F5;z-index:4;opacity:0;margin:0;pointer-events:none}
.fld .chessboard-stage{position:absolute;left:50%;top:calc(50% - 332px);width:min(1240px,88vw);aspect-ratio:16 / 10;height:auto;margin-left:calc(min(1240px,88vw) / -2);z-index:1;pointer-events:none;opacity:0;visibility:hidden;transform-origin:center center;will-change:transform,opacity}
.fld .bento-stage{position:absolute;inset-inline:28px;top:calc(9.5% + 312.5px);display:flex;align-items:flex-start;justify-content:center;z-index:2;pointer-events:none;overflow:visible}
.fld .bento-deck-chassis{width:min(860px,100%);padding:10px;border-radius:18px;background:rgba(9,10,13,.68);border:1px solid rgba(38,40,50,.85);box-shadow:0 32px 96px rgba(0,0,0,.92);perspective:1400px;transform-style:preserve-3d;overflow:visible;pointer-events:none}
.fld .ob-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:8px;transform-style:preserve-3d;overflow:visible}
.fld .cd-slot{position:relative;border-radius:12px;border:1px solid rgba(255,255,255,.022);background:transparent;transform-style:preserve-3d;overflow:visible}
.fld .cd-slot[data-deal-phase="settled"]{border-color:transparent;background:transparent}
.fld .cd-settled-layer{width:100%;height:100%;border-radius:12px}
.fld .cd-flight-proxy{position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none;overflow:visible}
.fld .cd-strip{position:absolute;inset-block:0;inset-inline-start:0;backface-visibility:hidden;overflow:hidden;pointer-events:none}
.fld .cd-strip-sheen{position:absolute;inset:0;pointer-events:none}
.fld .ob-slot-toolbar{grid-column:1 / -1;min-height:40px}
.fld .ob-slot-trajectory{grid-column:span 7;min-height:152px}
.fld .ob-slot-balance{grid-column:span 5;min-height:152px}
.fld .ob-slot-kpi{grid-column:span 3;min-height:82px}
.fld .ob-slot-bottom{grid-column:span 6;min-height:92px}
.fld .ob-card{width:100%;height:100%;border-radius:12px;padding:12px 14px;border:1px solid #262626;color:#F5F5F5;display:flex;flex-direction:column;justify-content:space-between;gap:8px;text-align:start;position:relative;overflow:hidden}
.fld .ob-obsidian{background:linear-gradient(170deg,#0F1117 0%,#08090C 100%)}
.fld .ob-graphite{background:linear-gradient(170deg,#161922 0%,#0C0E13 100%)}
.fld .ob-hdr{width:100%;min-height:40px;padding:2px 2px 4px;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:12px;background:transparent;border:0;color:#F5F5F5;font-family:'IBM Plex Sans Arabic','DM Sans',system-ui,-apple-system,sans-serif}
.fld .ob-hdr-brand-group{display:flex;align-items:baseline;gap:12px;min-width:0}
.fld .ob-hdr-wordmark{font-size:20px;font-weight:700;color:#F5F5F5;line-height:1.15;white-space:nowrap;letter-spacing:0}
.fld .ob-hdr-welcome{font-size:12px;font-weight:400;color:#8E939E;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fld .ob-hdr-controls{display:flex;align-items:center;gap:8px;flex-shrink:0}
.fld .ob-hdr-pill{display:inline-flex;align-items:center;gap:2px;height:32px;padding:3px;border-radius:9999px;background:#0D0F14;border:1px solid rgba(255,255,255,.11)}
.fld .ob-hdr-seg{display:inline-flex;align-items:center;justify-content:center;height:24px;padding:0 10px;border-radius:9999px;font-size:11px;font-weight:400;color:#8E939E;line-height:1;white-space:nowrap}
.fld .ob-hdr-seg-en{font-family:'DM Sans',system-ui,sans-serif;font-size:10.5px;font-weight:500;color:#D4D4D8}
.fld .ob-hdr-seg-active{padding:0 13px;background:#F4F4F6;color:#090A0D;font-weight:600}
.fld .ob-hdr-crown{width:32px;height:32px;border-radius:9999px;background:#0D0F14;border:1px solid rgba(255,255,255,.11);display:inline-flex;align-items:center;justify-content:center;color:#D8A848;flex-shrink:0}
.fld .ob-hdr-crown-svg{width:15px;height:15px;display:block}
.fld .ob-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.fld .ob-card-title{margin:0;font-size:12.5px;font-weight:500;color:#F5F5F5;line-height:1.25}
.fld .ob-card-sub{margin:2px 0 0;font-size:11px;color:#A1A1AA;line-height:1.3}
.fld .ob-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.fld .ob-legend-item{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;color:#A1A1AA;white-space:nowrap}
.fld .ob-dot-red{width:6px;height:6px;border-radius:50%;background:#F02D36;display:inline-block}
.fld .ob-dot-muted{width:6px;height:6px;border-radius:50%;background:#717684;display:inline-block}
.fld .ob-chart-wrap{flex:1;min-height:76px;width:100%;display:flex;align-items:flex-end}
.fld .ob-svg{width:100%;height:100%;display:block}
.fld .ob-gauge-wrap{display:flex;justify-content:center;align-items:center;height:64px}
.fld .ob-gauge-svg{width:142px;height:68px;display:block}
.fld .ob-bars{display:flex;flex-direction:column;gap:5px}
.fld .ob-bar-row{display:flex;align-items:center;gap:8px}
.fld .ob-bar-label{font-size:10.5px;color:#A1A1AA;min-width:74px;white-space:nowrap}
.fld .ob-bar-track{flex:1;height:4px;border-radius:999px;background:#1F222B;overflow:hidden;display:flex}
.fld .ob-bar-fill-red{height:100%;background:#F02D36;border-radius:999px}
.fld .ob-bar-fill-silver{height:100%;background:#9CA3AF;border-radius:999px}
.fld .ob-kpi{padding:10px 12px;gap:4px}
.fld .ob-kpi-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
.fld .ob-accent-tick{width:14px;height:2px;border-radius:999px;background:#F02D36}
.fld .ob-mono,.fld .ob-mono-dash{font-family:'JetBrains Mono',monospace;font-variant-numeric:tabular-nums;font-size:18px;font-weight:500;color:#F5F5F5;line-height:1.1}
.fld .ob-mono-dash{font-size:13px;color:#A1A1AA}
.fld .ob-dots-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;padding-top:2px}
.fld .ob-pip{height:6px;border-radius:999px;background:#242731;display:block}
.fld .ob-pip-on{height:6px;border-radius:999px;background:#F02D36;display:block}
.fld .ob-seq-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.fld .ob-seq-block{height:8px;border-radius:3px;background:#232630;display:block}
.fld .ob-seq-hi{background:#525866}
.fld .ob-seq-red{background:#F02D36}
.fld .ob-bottom{padding:11px 14px}
.fld .ob-session-list{display:flex;flex-direction:column;gap:6px}
.fld .ob-session-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fld .ob-session-name{font-size:11px;color:#D4D4D8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fld .ob-session-line{width:64px;height:4px;border-radius:999px;background:#1F222B;overflow:hidden;flex-shrink:0;display:flex}
.fld .ob-session-line i{height:100%;background:#717684;border-radius:999px}
.fld .ob-split-track{width:100%;height:6px;border-radius:999px;background:#1F222B;overflow:hidden;display:flex;gap:2px}
.fld .ob-split-a{height:100%;background:#9CA3AF;display:block}
.fld .ob-split-b{height:100%;background:#4B5160;display:block}
.fld .ob-split-c{height:100%;background:#F02D36;display:block}
.fld .ob-skeleton-line{width:54%;height:4px;border-radius:999px;background:#232630}
.fld .hint{position:absolute;left:0;right:0;margin:0 auto;bottom:10px;width:20px;height:28px;border:2px solid rgba(245,245,245,.4);border-radius:12px;z-index:5;opacity:0;pointer-events:none}
.fld .hint i{position:absolute;left:50%;top:6px;width:3px;height:6px;margin-left:-1.5px;border-radius:2px;background:#F5F5F5;animation:wheel 1.6s cubic-bezier(.5,0,.3,1) infinite}
@keyframes wheel{0%{transform:translateY(0);opacity:0}25%{opacity:1}70%{transform:translateY(9px);opacity:0}100%{opacity:0}}
.fld .panel{position:absolute;left:max(16px,calc(50% - 704px));top:380px;width:min(697px,calc(50% - 23px));height:540px;border-radius:34px;background:#fafafa;z-index:1;opacity:0}
.fld .tabs{position:absolute;left:0;right:0;top:0;height:92px;border-bottom:1.5px solid #ececec}
.fld .tab{position:absolute;top:32px;cursor:pointer;background:transparent;border:0;padding:0;text-align:left}
.fld .tab b{display:block;font-size:12px;font-weight:500;color:#1a1a1a;transition:color .25s}
.fld .tab small{display:block;margin-top:6px;font-size:10.5px;color:#6e6e6e}
.fld .tab.off b{color:#767676}
.fld .bar{position:absolute;bottom:-1.5px;height:1.5px;overflow:hidden}
.fld .bar i{position:absolute;inset:0 auto 0 0;width:0;background:var(--olive-d);display:block}
.fld .copy{position:absolute;left:36px;right:36px;bottom:42px}
.fld .copy h3{font-size:50px;line-height:1;color:#111;margin:0}
.fld .copy p{margin-top:20px;font-size:14px;line-height:19px;color:#3c3c3c;letter-spacing:-.005em;max-width:340px}
.fld .copy button,.fld .copy a{margin-top:24px;height:54px;padding:0 30px;border-radius:9px;background:var(--btn);color:#fff;display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:500;white-space:nowrap;cursor:pointer;border:0;transition:background .2s}
.fld .copy button:hover,.fld .copy a:hover{background:#2d2d2d}
.fld .pic{position:absolute;left:calc(50% + 7px);top:380px;width:min(697px,calc(50% - 23px));height:540px;border-radius:38px;overflow:hidden;z-index:1;background:#b8d4e2;opacity:0}
.fld .rock,.fld .rockfg{position:absolute;left:0;width:100%;background-repeat:no-repeat;transform-origin:50% 100%}
.fld .rock{inset:0;height:100%;background-image:url(${ROCK_IMAGE});background-size:cover;background-position:center}
.fld .rockfg{bottom:0;height:50%;background-image:url(${ROCK_IMAGE});background-size:100% 200%;background-position:center bottom;z-index:4;pointer-events:none;-webkit-mask-image:${ROCK_FG_MASK_URI};mask-image:${ROCK_FG_MASK_URI};-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.fld .glass{position:absolute;left:50%;margin-left:-175px;top:50%;margin-top:-172px;width:351px;height:345px;border-radius:24px;background:rgba(246,248,248,.88);backdrop-filter:blur(14px);z-index:3;box-shadow:0 20px 50px -30px rgba(30,50,70,.35)}
.fld .ch{position:absolute;left:20px;top:23px;height:41px;padding:0 7px;display:flex;align-items:center;gap:8px;background:#f9f9f9;border-radius:9px;box-shadow:0 0 0 1px #f1f1f1}
.fld .ch button{width:26px;height:26px;border-radius:6px;display:grid;place-items:center;font-size:11px;color:#161616;border:0;background:transparent;cursor:pointer;transition:background .15s,color .15s}
.fld .ch button:hover{background:#ecece8}
.fld .ch button.on{background:#1b1b1b;color:#fff}
.fld .gav{position:absolute;left:22px;top:89px;width:31px;height:31px;border-radius:50%;background:#ddd center/cover;box-shadow:0 0 0 2px #fff}
.fld .gav::after{content:"";position:absolute;right:-1px;top:1px;width:7px;height:7px;border-radius:50%;background:#7cc36a;box-shadow:0 0 0 1.5px #fff}
.fld .intg-wrap{position:absolute;left:50%;top:50%;width:416px;height:316px;margin-left:-208px;margin-top:-158px;z-index:2;pointer-events:none}
.fld .ints{position:absolute;left:0;top:0;width:416px;display:grid;grid-template-columns:1fr 1fr;gap:6px;pointer-events:none}
.fld .int{height:68px;border-radius:5px;background:rgba(255,255,255,.94);display:flex;align-items:center;gap:12px;padding:0 13px;box-shadow:0 1px 2px rgba(30,50,80,.05);border:0;text-align:left;cursor:pointer;transition:background .15s}
.fld .int:hover{background:#fff}
.fld .int .ic{width:40px;height:40px;border-radius:8px;background:var(--blue-bg);color:var(--blue);display:grid;place-items:center;font-size:19px;flex-shrink:0}
.fld .int b{display:block;font-size:13.5px;font-weight:500;letter-spacing:-.02em;color:#141414}
.fld .int small{display:block;font-size:12px;color:#727272;margin-top:2px}
.fld .wire{position:absolute;left:208px;top:222px;width:1px;height:35px;background:linear-gradient(#c9d6ef,#e9d6c9);z-index:2;transform-origin:50% 0}
.fld .ai{position:absolute;left:122px;top:257px;width:171px;height:53px;border-radius:11px;padding:2px;background:linear-gradient(90deg,#b9cdf5,#f3cdb4);z-index:2}
.fld .ai div{height:100%;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;gap:16px}
.fld .ai span{width:34px;height:34px;display:grid;place-items:center;font-size:21px;color:#151515}
.fld .ai span.cl{color:var(--claude)}
@media (min-width:768px) and (max-width:1279px), (min-width:768px) and (max-height:839px){
  .fld .h1{top:clamp(68px,8vh,88px);font-size:clamp(44px,5vw,66px);line-height:1.06}
  .fld .hero-desc{top:clamp(184px,calc(8vh + 126px),236px);font-size:clamp(15px,1.45vw,17px)}
  .fld .cta{top:clamp(250px,calc(8vh + 190px),304px);height:50px}
  .fld .chessboard-stage{top:calc(50% - min(332px,36vh))}
  .fld .bento-stage{top:clamp(320px,calc(8vh + 258px),378px)}
  .fld .bento-deck-chassis{width:min(760px,100%);padding:8px}
  .fld .ob-grid{gap:7px}
  .fld .ob-slot-toolbar{min-height:36px}
  .fld .ob-hdr{min-height:36px;gap:10px}
  .fld .ob-hdr-wordmark{font-size:18px}
  .fld .ob-hdr-welcome{font-size:11px}
  .fld .ob-hdr-controls{gap:6px}
  .fld .ob-hdr-pill{height:28px;padding:2px}
  .fld .ob-hdr-seg{height:22px;padding:0 8px;font-size:10.5px}
  .fld .ob-hdr-seg-active{padding:0 11px}
  .fld .ob-hdr-crown{width:28px;height:28px}
  .fld .ob-hdr-crown-svg{width:13px;height:13px}
  .fld .ob-slot-trajectory,.fld .ob-slot-balance{min-height:126px}
  .fld .ob-slot-kpi{min-height:70px}
  .fld .ob-slot-bottom{min-height:78px}
  .fld .ob-card{padding:9px 11px;gap:6px}
  .fld .ob-gauge-wrap{height:52px}
}
@media (min-width:768px) and (max-width:1120px){
  .fld .tab small{display:none}
  .fld .tabs{height:76px}
  .fld .tab{top:26px}
  .fld .intg-wrap{transform:scale(0.84);transform-origin:center center}
}
@media (max-width:767px){
  .fld-body{width:100%!important}
  .fld .nav{height:76px}
  .fld .logo{left:18px;top:22px}
  .fld .outplay-wm{font-size:21px}
  .fld .pill{display:none}
  .fld .wl{right:18px;top:18px;width:110px;height:40px;font-size:12px}
  .fld .h1{top:84px;font-size:32px;line-height:1.12;padding:0 20px}
  .fld .hero-desc{top:170px;font-size:14.5px;line-height:1.48;padding:0 24px}
  .fld .cta{top:256px;min-width:156px;height:48px;font-size:13.5px}
  .fld .h2{top:96px;font-size:26px;line-height:1.12;padding:0 18px}
  .fld .chessboard-stage{left:50%;top:224px;width:430px;height:360px;margin-left:-215px;aspect-ratio:auto}
  .fld .bento-stage{inset-inline:12px;top:334px}
  .fld .bento-deck-chassis{width:100%;max-width:366px;padding:8px;border-radius:14px;perspective:960px}
  .fld .ob-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .fld .ob-slot-toolbar{grid-column:1 / -1;min-height:auto}
  .fld .ob-slot-trajectory{grid-column:1 / -1;min-height:92px}
  .fld .ob-slot-balance{grid-column:1 / -1;min-height:82px}
  .fld .ob-slot-kpi{grid-column:span 1;min-height:56px}
  .fld .ob-slot-bottom{grid-column:span 1;min-height:68px}
  .fld .ob-card{padding:8px 10px;gap:4px;border-radius:10px}
  .fld .ob-hdr{min-height:auto;padding:2px 0 3px;flex-wrap:wrap;row-gap:6px;column-gap:8px}
  .fld .ob-hdr-brand-group{flex:1 1 100%;gap:8px}
  .fld .ob-hdr-wordmark{font-size:16px}
  .fld .ob-hdr-welcome{font-size:10.5px}
  .fld .ob-hdr-controls{flex:1 1 100%;justify-content:space-between;gap:6px}
  .fld .ob-hdr-pill{height:26px;padding:2px}
  .fld .ob-hdr-seg{height:20px;padding:0 7px;font-size:10px}
  .fld .ob-hdr-seg-en{font-size:9.5px}
  .fld .ob-hdr-seg-active{padding:0 9px}
  .fld .ob-hdr-crown{width:26px;height:26px}
  .fld .ob-hdr-crown-svg{width:12px;height:12px}
  .fld .ob-legend{display:none}
  .fld .ob-card-title{font-size:11px}
  .fld .ob-card-sub{font-size:9.5px}
  .fld .ob-chart-wrap{min-height:46px}
  .fld .ob-gauge-wrap{height:40px}
  .fld .ob-gauge-svg{width:96px;height:44px}
  .fld .ob-bars{gap:3px}
  .fld .ob-bar-label{font-size:9px;min-width:54px}
  .fld .ob-mono{font-size:14px}
  .fld .ob-session-name{font-size:9.5px}
  .fld .ob-session-line{width:34px}
  .fld .hint{bottom:20px}
  .fld .panel{left:10px!important;width:calc(100% - 20px)!important;height:252px!important;border-radius:22px}
  .fld .tabs{height:64px}
  .fld .tab{top:18px}
  .fld .tab b{font-size:11px}
  .fld .tab small{display:none}
  .fld .tab[data-tab="agents"]{left:18px!important}
  .fld .tab[data-tab="integrations"]{left:92px!important}
  .fld .tab[data-tab="prototype"]{left:192px!important}
  .fld .tab[data-tab="export"]{left:278px!important}
  .fld .bar{display:none}
  .fld .copy{left:18px;right:18px;bottom:20px}
  .fld .copy h3{font-size:30px}
  .fld .copy p{margin-top:10px;font-size:12.5px;line-height:1.4;max-width:none}
  .fld .copy p br{display:none}
  .fld .copy button,.fld .copy a{margin-top:14px;height:42px;padding:0 20px;font-size:13px}
  .fld .pic{left:10px!important;width:calc(100% - 20px)!important;border-radius:22px}
  .fld .glass{transform-origin:center center}
  .fld .intg-wrap{transform:scale(0.8);transform-origin:center center}
}
@media (max-width:767px) and (max-height:700px){
  .fld .h1{top:68px;font-size:29px}
  .fld .hero-desc{top:144px;font-size:13.5px}
  .fld .cta{top:222px;height:44px}
  .fld .chessboard-stage{top:190px;width:380px;height:310px;margin-left:-190px}
  .fld .bento-stage{top:284px}
  .fld .bento-deck-chassis{max-width:336px;padding:6px}
  .fld .ob-grid{gap:5px}
  .fld .ob-slot-toolbar{min-height:auto}
  .fld .ob-hdr-wordmark{font-size:15px}
  .fld .ob-hdr-welcome{font-size:10px}
  .fld .ob-hdr-seg{padding:0 6px;font-size:9.5px}
  .fld .ob-hdr-seg-active{padding:0 8px}
  .fld .ob-slot-trajectory{min-height:66px}
  .fld .ob-slot-balance{min-height:64px}
  .fld .ob-slot-kpi{min-height:46px}
  .fld .ob-slot-bottom{min-height:56px}
  .fld .ob-card{padding:6px 8px;gap:3px}
  .fld .ob-card-sub{display:none}
  .fld .ob-gauge-wrap{height:32px}
  .fld .ob-gauge-svg{width:80px;height:34px}
  .fld .hint{bottom:12px}
  .fld .panel{height:212px!important}
  .fld .tabs{height:52px}
  .fld .tab{top:14px}
  .fld .copy{bottom:14px}
  .fld .copy h3{font-size:26px}
  .fld .copy p{margin-top:8px;font-size:12px}
  .fld .copy button,.fld .copy a{margin-top:10px;height:38px}
}
`;

export function FlooLandingScroll({ className = "", dir }: FlooLandingScrollProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const cardSlotRefs = useRef<Array<CardDealSlotHandle | null>>([]);
  const [isRtl, setIsRtl] = useState<boolean>(() => {
    if (dir) return dir === "rtl";
    if (typeof document !== "undefined") {
      return (document.documentElement.dir || document.body?.dir || "").toLowerCase() === "rtl";
    }
    return false;
  });
  const isRtlRef = useRef(isRtl);

  // Refs driven at 60fps by the scroll-story renderer without React re-renders
  const heroRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const chessboardRef = useRef<HTMLDivElement>(null);
  const crmRef = useRef<HTMLDivElement>(null);
  const h2Ref = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tab0Ref = useRef<HTMLButtonElement>(null);
  const tab1Ref = useRef<HTMLButtonElement>(null);
  const bar0Ref = useRef<HTMLElement>(null);
  const bar1Ref = useRef<HTMLElement>(null);
  const copyARef = useRef<HTMLDivElement>(null);
  const copyBRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLElement>(null);
  const rockRef = useRef<HTMLDivElement>(null);
  const rockfgRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const gmsgRef = useRef<HTMLDivElement>(null);
  const glookRef = useRef<HTMLDivElement>(null);
  const spin2Ref = useRef<HTMLSpanElement>(null);
  const gfoundRef = useRef<HTMLDivElement>(null);
  const intsWrapRef = useRef<HTMLDivElement>(null);
  const wireRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);

  const [activeChannel, setActiveChannel] = useState<string>("grid");
  const [selectedAgent, setSelectedAgent] = useState<AgentId>("claude");
  const [overrideTab, setOverrideTab] = useState<"prototype" | "export" | null>(null);
  const [scrollPhaseTab, setScrollPhaseTab] = useState<"agents" | "integrations">("agents");
  const [copiedInline, setCopiedInline] = useState(false);
  const [prototypeStep, setPrototypeStep] = useState<0 | 1 | 2>(0);
  const [exportedFeedback, setExportedFeedback] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [mcpModalOpen, setMcpModalOpen] = useState(false);
  const [integrationsModalOpen, setIntegrationsModalOpen] = useState(false);
  const [connectedIntegrations, setConnectedIntegrations] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(INITIAL_INTEGRATIONS.map((item) => [item.id, item.connectedByDefault])),
  );

  const effectiveTab: TabId = overrideTab ?? scrollPhaseTab;
  const currentAgent = AGENT_PRESETS[selectedAgent];

  const scrollToFraction = (fraction: number) => {
    const pg = bodyRef.current;
    if (!pg) return;
    const stageH = stageRef.current?.clientHeight || window.innerHeight || fitRef.current.stageHeight;
    const top = getWindowScrollTopForTrackFraction(
      fraction,
      window.scrollY,
      pg.getBoundingClientRect().top,
      pg.offsetHeight,
      stageH,
    );
    window.scrollTo({ top, behavior: "smooth" });
  };

  const stageRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef({
    stageWidth: 1440,
    stageHeight: 900,
    isMobile: false,
  });

  useEffect(() => {
    const el = scrollerRef.current;
    const pg = bodyRef.current;
    if (!el || !pg) return;

    let lockedMobileHeight = 0;
    let lastMobileWidth = 0;
    let lastAppliedWidth = 0;
    let lastAppliedHeight = 0;

    const fit = () => {
      const rawW = document.documentElement.clientWidth || window.innerWidth || el.clientWidth;
      const rawH = window.innerHeight || document.documentElement.clientHeight || 900;
      const isMob = rawW < 768;

      // Stabilize mobile height against minor browser URL-bar chrome collapse during scroll,
      // while responding immediately to orientation changes or large resizes.
      let effectiveH = rawH;
      if (isMob) {
        if (
          rawW !== lastMobileWidth ||
          lockedMobileHeight === 0 ||
          Math.abs(rawH - lockedMobileHeight) > 120
        ) {
          lockedMobileHeight = rawH;
          lastMobileWidth = rawW;
        }
        effectiveH = lockedMobileHeight;
      } else {
        lockedMobileHeight = 0;
        lastMobileWidth = 0;
      }

      const nextFit = computeViewportFit(rawW, effectiveH);
      if (
        nextFit.stageWidth === lastAppliedWidth &&
        nextFit.stageHeight === lastAppliedHeight
      ) {
        return;
      }
      lastAppliedWidth = nextFit.stageWidth;
      lastAppliedHeight = nextFit.stageHeight;

      fitRef.current = {
        stageWidth: nextFit.stageWidth,
        stageHeight: nextFit.stageHeight,
        isMobile: nextFit.isMobile,
      };
      pg.style.zoom = "";
      pg.style.width = "100%";
      pg.style.height = `${nextFit.bodyHeight}px`;
      if (stageRef.current) {
        stageRef.current.style.height = `${nextFit.stageHeight}px`;
      }
      if (sceneRef.current) {
        sceneRef.current.style.height = `${nextFit.stageHeight}px`;
      }
    };

    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const applyBlur = (
      node: HTMLElement | null,
      val: { opacity: number; blurPx: number; translateYPx: number },
    ) => {
      if (!node) return;
      node.style.opacity = val.opacity.toFixed(3);
      node.style.filter = `blur(${val.blurPx.toFixed(2)}px)`;
      node.style.transform = `translateY(${val.translateYPx.toFixed(2)}px)`;
    };

    const applyReveal = (
      node: Element | null | undefined,
      val: { opacity: number; maxHeightPx: number; marginTopPx: number; blurPx: number },
    ) => {
      const elNode = node as HTMLElement | null | undefined;
      if (!elNode) return;
      elNode.style.opacity = val.opacity.toFixed(3);
      elNode.style.maxHeight = `${val.maxHeightPx.toFixed(1)}px`;
      elNode.style.marginTop = `${val.marginTopPx.toFixed(1)}px`;
      elNode.style.filter = `blur(${val.blurPx.toFixed(2)}px)`;
    };

    let lastPhaseTab: "agents" | "integrations" = "agents";

    const renderFrame = (t: number, s: number) => {
      const { stageWidth, stageHeight, isMobile } = fitRef.current;
      const f = computeScrollTimeline(t, s, stageWidth, stageHeight, isMobile, {
        isRtl: isRtlRef.current,
        prefersReducedMotion,
      });

      if (heroRef.current) {
        heroRef.current.style.left = `${f.heroLeftPx.toFixed(1)}px`;
        heroRef.current.style.top = `${f.heroTopPx.toFixed(1)}px`;
        heroRef.current.style.width = `${f.heroWidthPx.toFixed(1)}px`;
        heroRef.current.style.height = `${f.heroHeightPx.toFixed(1)}px`;
        heroRef.current.style.borderRadius = `${f.heroRadiusPx.toFixed(1)}px`;
      }
      if (navRef.current) navRef.current.style.opacity = f.navOpacity.toFixed(3);
      if (logoRef.current) logoRef.current.style.transform = `scale(${f.logoScale.toFixed(3)})`;

      if (h1Ref.current) {
        const lines = Array.from(h1Ref.current.children) as HTMLElement[];
        lines.forEach((line, idx) => {
          if (f.h1Lines[idx]) applyBlur(line, f.h1Lines[idx]);
        });
      }
      applyBlur(descRef.current, f.h1Lines[2]);
      applyBlur(ctaRef.current, f.cta);

      if (chessboardRef.current) {
        chessboardRef.current.style.opacity = f.chessboardOpacity.toFixed(3);
        chessboardRef.current.style.visibility = f.chessboardVisible ? "visible" : "hidden";
        chessboardRef.current.style.transform = `translateY(${f.chessboardTranslateYPx.toFixed(1)}px) scale(${f.chessboardScale.toFixed(4)})`;
      }
      if (crmRef.current) {
        crmRef.current.style.transform = `translateY(${f.crmTranslateYPx.toFixed(1)}px) scale(${f.crmScale.toFixed(4)})`;
        crmRef.current.style.opacity = f.crmOpacity.toFixed(3);
      }
      for (let i = 0; i < f.bentoDeck.cards.length; i++) {
        cardSlotRefs.current[i]?.applyFrame(f.bentoDeck.cards[i]);
      }
      if (sceneRef.current) {
        sceneRef.current.style.transform = `scale(${f.sceneScale.toFixed(4)})`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = f.hintOpacity.toFixed(3);
      }

      if (h2Ref.current) {
        h2Ref.current.style.opacity = f.h2Visible ? "1" : "0";
        const h2Lines = Array.from(h2Ref.current.children) as HTMLElement[];
        h2Lines.forEach((line, idx) => {
          if (f.h2Lines[idx]) applyBlur(line, f.h2Lines[idx]);
        });
      }

      if (picRef.current) {
        picRef.current.style.opacity = f.picOpacity.toFixed(3);
        picRef.current.style.filter = `blur(${f.picBlurPx.toFixed(2)}px) brightness(${f.picBrightness.toFixed(3)})`;
        if (isMobile) {
          const mobilePanelHeight = stageHeight < 700 ? 212 : 252;
          const mobilePicTop = f.splitTopPx + mobilePanelHeight + 10;
          picRef.current.style.top = `${mobilePicTop}px`;
          picRef.current.style.height = `${Math.max(190, stageHeight - mobilePicTop - 10)}px`;
        } else {
          picRef.current.style.top = `${f.splitTopPx}px`;
          picRef.current.style.height = `${f.splitHeightPx}px`;
        }
      }
      if (panelRef.current) {
        panelRef.current.style.opacity = f.panelOpacity.toFixed(3);
        panelRef.current.style.top = `${f.splitTopPx}px`;
        if (!isMobile) {
          panelRef.current.style.height = `${f.splitHeightPx}px`;
        }
      }
      if (tabsRef.current) tabsRef.current.style.opacity = f.tabsOpacity.toFixed(3);

      const nextPhase = f.switchProgress > 0.5 ? "integrations" : "agents";
      if (nextPhase !== lastPhaseTab) {
        lastPhaseTab = nextPhase;
        setScrollPhaseTab(nextPhase);
      }

      if (copyARef.current) {
        copyARef.current.style.opacity = f.copyAOpacity.toFixed(3);
        copyARef.current.style.transform = `translateY(${f.copyATranslateYPx.toFixed(1)}px)`;
        copyARef.current.style.filter = `blur(${f.copyABlurPx.toFixed(2)}px)`;
        copyARef.current.style.pointerEvents = f.copyAOpacity > 0.3 ? "auto" : "none";
      }
      if (copyBRef.current) {
        copyBRef.current.style.opacity = f.copyBOpacity.toFixed(3);
        copyBRef.current.style.transform = `translateY(${f.copyBTranslateYPx.toFixed(1)}px)`;
        copyBRef.current.style.filter = `blur(${f.copyBBlurPx.toFixed(2)}px)`;
        copyBRef.current.style.pointerEvents = f.copyBOpacity > 0.3 ? "auto" : "none";
      }
      if (tab0Ref.current) tab0Ref.current.classList.toggle("off", f.switchProgress > 0.5);
      if (tab1Ref.current) tab1Ref.current.classList.toggle("off", f.switchProgress <= 0.5);

      if (glassRef.current) {
        const glassResponsiveScale = isMobile
          ? 0.72
          : stageWidth < 1120
            ? Math.min(1, ((stageWidth - 46) / 2 - 24) / 351)
            : 1;
        glassRef.current.style.opacity = f.glassOpacity.toFixed(3);
        glassRef.current.style.transform = `translateY(${f.glassTranslateYPx.toFixed(1)}px) scale(${(
          f.glassScale * glassResponsiveScale
        ).toFixed(4)})`;
        glassRef.current.style.filter = `blur(${f.glassBlurPx.toFixed(2)}px)`;
        glassRef.current.style.pointerEvents = f.glassOpacity > 0.3 ? "auto" : "none";
      }
      applyBlur(gmsgRef.current, f.gmsg);
      applyBlur(glookRef.current, f.glook);
      if (gfoundRef.current) {
        gfoundRef.current.style.opacity = f.gfoundOpacity.toFixed(3);
        gfoundRef.current.style.transform = `translateY(${f.gfoundTranslateYPx.toFixed(1)}px)`;
        applyReveal(gfoundRef.current.children[1], f.gfoundLine1);
        applyReveal(gfoundRef.current.children[2], f.gfoundLine2);
      }
      if (spin2Ref.current) {
        spin2Ref.current.style.transform = `rotate(${f.spinDeg.toFixed(0)}deg)`;
      }

      if (intsWrapRef.current) {
        const cards = Array.from(intsWrapRef.current.children) as HTMLElement[];
        cards.forEach((card, i) => {
          const item = f.integrationCards[i];
          if (!item) return;
          card.style.opacity = item.opacity.toFixed(3);
          card.style.transform = `translateY(${item.translateYPx.toFixed(1)}px) scale(${item.scale.toFixed(4)})`;
          card.style.filter = `blur(${item.blurPx.toFixed(2)}px)`;
          card.style.pointerEvents = item.opacity > 0.3 ? "auto" : "none";
        });
      }
      if (wireRef.current) {
        wireRef.current.style.opacity = f.wireOpacity.toFixed(3);
        wireRef.current.style.transform = `scaleY(${f.wireScaleY.toFixed(3)})`;
      }
      if (aiRef.current) {
        aiRef.current.style.opacity = f.aiOpacity.toFixed(3);
        aiRef.current.style.transform = `translateY(${f.aiTranslateYPx.toFixed(1)}px)`;
        aiRef.current.style.filter = `blur(${f.aiBlurPx.toFixed(2)}px)`;
      }

      if (bar0Ref.current) {
        bar0Ref.current.style.width = `${f.bar0WidthPct.toFixed(2)}%`;
        bar0Ref.current.style.background = f.bar0Muted ? "var(--olive)" : "var(--olive-d)";
      }
      if (bar1Ref.current) {
        bar1Ref.current.style.width = `${f.bar1WidthPct.toFixed(2)}%`;
      }
      const rockTransform = `scale(${f.rockScale.toFixed(4)})`;
      if (rockRef.current) rockRef.current.style.transform = rockTransform;
      if (rockfgRef.current) rockfgRef.current.style.transform = rockTransform;
    };

    const readTrackProgress = () => {
      const stageH = stageRef.current?.clientHeight || fitRef.current.stageHeight;
      return computeTrackScrollProgress(pg.getBoundingClientRect().top, pg.offsetHeight, stageH);
    };

    let sTarget = readTrackProgress();
    let sCurrent = sTarget;
    // If refreshed mid-scroll, start settled so hero/Bento/chessboard render synchronously with zero flash.
    let skipIntro = prefersReducedMotion || sTarget > 0.005;
    const t0 = performance.now();
    let rafId = 0;
    let lastTickNow = 0;

    const tick = (now: number) => {
      const elapsed = skipIntro ? INTRO_DURATION_SEC + 1 : (now - t0) / 1000;
      const dtMs = lastTickNow > 0 ? Math.min(66.7, Math.max(4, now - lastTickNow)) : 16.667;
      lastTickNow = now;

      sTarget = readTrackProgress();
      if (prefersReducedMotion) {
        sCurrent = sTarget;
      } else {
        const alpha = 1 - Math.pow(1 - 0.14, dtMs / 16.667);
        sCurrent += (sTarget - sCurrent) * alpha;
        if (Math.abs(sTarget - sCurrent) < 0.0003) sCurrent = sTarget;
      }
      renderFrame(elapsed, sCurrent);
      if (elapsed < INTRO_DURATION_SEC || sCurrent !== sTarget) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTickNow = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        lastTickNow = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      fit();
      sTarget = readTrackProgress();
      if (prefersReducedMotion) {
        sCurrent = sTarget;
      }
      wake();
    };

    const handlePageShow = () => {
      fit();
      const restoredS = readTrackProgress();
      sTarget = restoredS;
      sCurrent = restoredS;
      if (restoredS > 0.005) skipIntro = true;
      renderFrame(skipIntro ? INTRO_DURATION_SEC + 1 : (performance.now() - t0) / 1000, sCurrent);
    };

    // Synchronous initial paint before first rAF tick to prevent flash on reload while scrolled.
    renderFrame(skipIntro ? INTRO_DURATION_SEC + 1 : 0, sCurrent);

    const dirObserver = new MutationObserver(() => {
      const docRtl =
        dir !== undefined
          ? dir === "rtl"
          : (document.documentElement.dir || document.body?.dir || "").toLowerCase() === "rtl";
      if (docRtl !== isRtlRef.current) {
        isRtlRef.current = docRtl;
        setIsRtl(docRtl);
        renderFrame(skipIntro ? INTRO_DURATION_SEC + 1 : (performance.now() - t0) / 1000, sCurrent);
      }
    });
    if (!dir && typeof document !== "undefined") {
      dirObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["dir"],
      });
    }

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("pageshow", handlePageShow);
    if (!skipIntro) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      dirObserver.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pageshow", handlePageShow);
      ro.disconnect();
    };
  }, [dir]);

  const handleCopyConfig = async () => {
    const json = buildMcpConfigJson(currentAgent.label);
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      // Clipboard may be blocked in non-HTTPS or headless contexts
    }
    setCopiedInline(true);
    setTimeout(() => setCopiedInline(false), 2000);
    setMcpModalOpen(true);
  };

  const handleExportHtml = () => {
    const snippet = `<section class="floo-export"><h1>${currentAgent.label} Canvas Export</h1><p>${currentAgent.replies[1]}</p></section>`;
    try {
      navigator.clipboard?.writeText(snippet);
    } catch {
      // Safe fallback
    }
    setExportedFeedback(true);
    setTimeout(() => setExportedFeedback(false), 2200);
  };

  const handleTabClick = (tab: TabId) => {
    if (tab === "agents") {
      setOverrideTab(null);
      scrollToFraction(TAB_SCROLL_FRACTIONS.agents);
    } else if (tab === "integrations") {
      setOverrideTab(null);
      scrollToFraction(TAB_SCROLL_FRACTIONS.integrations);
    } else {
      setOverrideTab(tab);
      const pg = bodyRef.current;
      if (pg) {
        const stageH = stageRef.current?.clientHeight || fitRef.current.stageHeight;
        const currentS = computeTrackScrollProgress(
          pg.getBoundingClientRect().top,
          pg.offsetHeight,
          stageH,
        );
        if (currentS < 0.45 || currentS >= SPLIT_PROGRESS) {
          scrollToFraction(0.69);
        }
      }
    }
  };

  const prototypeLabels = ["Cart frame", "Payment step", "Order confirmed"] as const;

  return (
    <div
      ref={scrollerRef}
      className={`fld ${className}`}
      data-testid="floo-landing-scroll"
      data-active-tab={effectiveTab}
      data-selected-agent={selectedAgent}
    >
      <style>{SCOPED_CSS}</style>

      <div ref={bodyRef} className="fld-body">
        <div ref={stageRef} className="stage">
          <section className="hero" ref={heroRef}>
            <div className="scene" ref={sceneRef}>
              <div
                className="chessboard-stage"
                ref={chessboardRef}
                data-testid="outplay-chessboard-stage"
                aria-hidden="true"
              >
                <OutplayChessboard3D className="w-full h-full block" />
              </div>

              <div className="bento-stage" ref={crmRef} data-testid="outplay-bento-stage">
                <div
                  className="bento-deck-chassis"
                  dir={isRtl ? "rtl" : "ltr"}
                  data-testid="outplay-bento-grid"
                >
                  <div className="ob-grid">
                    {OUTPLAY_BENTO_SLOTS.map((slot) => (
                      <CardDealSlot
                        key={slot.id}
                        ref={(handle) => {
                          cardSlotRefs.current[slot.id] = handle;
                        }}
                        slotIndex={slot.id}
                        className={slot.gridClass}
                        isRtl={isRtl}
                        accentTint={slot.accentTint}
                      >
                        <OutplayBentoSettledCard slotIndex={slot.id} isRtl={isRtl} />
                      </CardDealSlot>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <nav className="nav" ref={navRef} aria-label="Primary navigation">
              <button
                type="button"
                className="logo"
                ref={logoRef}
                onClick={() => scrollToFraction(0)}
                aria-label="Outplay — back to top"
              >
                <span className="outplay-wm serif">Outplay</span>
              </button>

              <div className="pill" role="group" aria-label="Workspace channels">
                <button
                  type="button"
                  className={`pb ${activeChannel === "grid" ? "on" : ""}`}
                  onClick={() => {
                    setActiveChannel("grid");
                    scrollToFraction(0);
                  }}
                  aria-label="Canvas overview"
                  aria-pressed={activeChannel === "grid"}
                >
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`pb ${activeChannel === "instagram" ? "on" : ""}`}
                  onClick={() => setActiveChannel("instagram")}
                  aria-label="Instagram community"
                  aria-pressed={activeChannel === "instagram"}
                >
                  <BrandGlyph name="instagram" />
                </button>
                <button
                  type="button"
                  className={`pb ${activeChannel === "threads" ? "on" : ""}`}
                  onClick={() => setActiveChannel("threads")}
                  aria-label="Threads community"
                  aria-pressed={activeChannel === "threads"}
                >
                  <BrandGlyph name="threads" />
                </button>
                <button
                  type="button"
                  className={`pb ${activeChannel === "x" ? "on" : ""}`}
                  onClick={() => setActiveChannel("x")}
                  aria-label="X community"
                  aria-pressed={activeChannel === "x"}
                >
                  <BrandGlyph name="x" />
                </button>
                <button
                  type="button"
                  className={`pb ${activeChannel === "user" ? "on" : "soft"}`}
                  onClick={() => {
                    setActiveChannel("user");
                    setWaitlistOpen(true);
                  }}
                  aria-label="Team account"
                  aria-pressed={activeChannel === "user"}
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                className="wl"
                onClick={() => setWaitlistOpen(true)}
              >
                Get started
              </button>
            </nav>

            <h1 className="h1 serif" ref={h1Ref}>
              <span>Chess is more than a game.</span>
              <span>It&rsquo;s a world.</span>
            </h1>

            <p className="hero-desc" ref={descRef}>
              Play, learn, analyze, compete, and connect. Everything that makes chess worth playing, brought together in one place.
            </p>

            <button
              type="button"
              className="cta"
              ref={ctaRef}
              onClick={() => scrollToFraction(TAB_SCROLL_FRACTIONS.agents)}
            >
              Explore Outplay
            </button>

            <div className="hint" ref={hintRef} aria-hidden="true">
              <i />
            </div>

            <h2 className="h2 serif" ref={h2Ref}>
              <span>Chess is more than a game.</span>
              <span>It&rsquo;s a world.</span>
            </h2>
          </section>

          <section className="panel" ref={panelRef} aria-label="Capabilities">
            <div className="tabs" ref={tabsRef} role="tablist" aria-label="Product workflow">
              <button
                type="button"
                role="tab"
                data-tab="agents"
                aria-selected={effectiveTab === "agents"}
                className={`tab ${effectiveTab !== "agents" ? "off" : ""}`}
                ref={tab0Ref}
                style={{ left: "4.73%" }}
                onClick={() => handleTabClick("agents")}
              >
                <b>Agents</b>
                <small>Claude Code, Cursor, Codex</small>
              </button>

              <button
                type="button"
                role="tab"
                data-tab="integrations"
                aria-selected={effectiveTab === "integrations"}
                className={`tab ${effectiveTab !== "integrations" ? "off" : ""}`}
                ref={tab1Ref}
                style={{ left: "29.7%" }}
                onClick={() => handleTabClick("integrations")}
              >
                <b>Integrations</b>
                <small>Linear, Slack, GitHub</small>
              </button>

              <button
                type="button"
                role="tab"
                data-tab="prototype"
                aria-selected={effectiveTab === "prototype"}
                className={`tab ${effectiveTab !== "prototype" ? "off" : ""}`}
                style={{ left: "53.95%" }}
                onClick={() => handleTabClick("prototype")}
              >
                <b>Prototype</b>
                <small>Click through</small>
              </button>

              <button
                type="button"
                role="tab"
                data-tab="export"
                aria-selected={effectiveTab === "export"}
                className={`tab ${effectiveTab !== "export" ? "off" : ""}`}
                style={{ left: "75.61%" }}
                onClick={() => handleTabClick("export")}
              >
                <b>Export</b>
                <small>PNG, PDF or HTML</small>
              </button>

              <div className="bar" style={{ left: "0%", width: "27.4%" }}>
                <i ref={bar0Ref} />
              </div>
              <div className="bar" style={{ left: "27.4%", width: "24.68%" }}>
                <i ref={bar1Ref} />
              </div>
              <div className="bar" style={{ left: "52.08%", width: "21.66%" }}>
                <i style={{ width: effectiveTab === "prototype" ? "100%" : "0%" }} />
              </div>
              <div className="bar" style={{ left: "73.74%", width: "26.26%" }}>
                <i style={{ width: effectiveTab === "export" ? "100%" : "0%" }} />
              </div>
            </div>

            {overrideTab === "prototype" ? (
              <div className="copy" style={{ opacity: 1 }}>
                <h3 className="serif">Prototype</h3>
                <p>
                  Link frames into clickable flows without switching modes. Currently previewing:{" "}
                  <strong>{prototypeLabels[prototypeStep]}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setPrototypeStep((prev) => ((prev + 1) % 3) as 0 | 1 | 2)}
                >
                  Next frame ({prototypeStep + 1}/3)
                </button>
              </div>
            ) : overrideTab === "export" ? (
              <div className="copy" style={{ opacity: 1 }}>
                <h3 className="serif">Export</h3>
                <p>
                  Export any selected frame or multi-screen flow as clean HTML, Tailwind CSS, PNG,
                  or vector PDF with tokens intact.
                </p>
                <button type="button" onClick={handleExportHtml}>
                  {exportedFeedback ? <Check className="w-4 h-4" /> : null}
                  <span>{exportedFeedback ? "Copied HTML snippet" : "Export HTML bundle"}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="copy" ref={copyARef}>
                  <h3 className="serif">Agents</h3>
                  <p>
                    Connect Claude Code, Cursor, Codex or any
                    <br />
                    MCP client with an agent key. It works as you,
                    <br />
                    and you watch every frame appear.
                  </p>
                  <button type="button" onClick={handleCopyConfig}>
                    {copiedInline ? <Check className="w-4 h-4" /> : null}
                    <span>{copiedInline ? "Copied config" : "Copy config"}</span>
                  </button>
                </div>

                <div className="copy" ref={copyBRef}>
                  <h3 className="serif">Integrations</h3>
                  <p>
                    Turn Linear issues into frames, get Slack
                    <br />
                    pings when your agents finish, and import any
                    <br />
                    live website onto the canvas.
                  </p>
                  <button
                    type="button"
                    style={{ padding: "0 36px" }}
                    onClick={() => setIntegrationsModalOpen(true)}
                  >
                    Connect your tools
                  </button>
                </div>
              </>
            )}
          </section>

          <section className="pic" ref={picRef} aria-label="Interactive showcase preview">
            <div className="rock" ref={rockRef} />

            <div className="glass" ref={glassRef}>
              <div className="ch" role="group" aria-label="Choose AI agent">
                {(["claude", "cursor", "openai", "gemini", "mcp"] as AgentId[]).map((agentKey) => {
                  const preset = AGENT_PRESETS[agentKey];
                  return (
                    <button
                      key={agentKey}
                      type="button"
                      className={selectedAgent === agentKey ? "on" : ""}
                      onClick={() => setSelectedAgent(agentKey)}
                      aria-label={`Preview ${preset.label}`}
                      aria-pressed={selectedAgent === agentKey}
                    >
                      {agentKey === "mcp" ? (
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <BrandGlyph name={agentKey} />
                      )}
                    </button>
                  );
                })}
              </div>

              <span
                className="gav"
                style={{ backgroundImage: `url(${AVATAR_MAYA})` }}
                aria-hidden="true"
              />

              <div
                className="msg"
                ref={gmsgRef}
                style={{ left: 58, top: 89, width: 269, background: "#fff" }}
              >
                <div className="t">
                  Maya <span>{overrideTab === "prototype" ? `#${prototypeLabels[prototypeStep].toLowerCase().replace(/\s+/g, "-")}` : "#checkout"}</span>
                  <MessageSquare className="ml-auto w-[11px] h-[11px] text-[#9aa3b5]" aria-hidden="true" />
                </div>
                <p>
                  <b>{currentAgent.handle}</b> {currentAgent.prompt}
                </p>
              </div>

              <div className="lookup" ref={glookRef} style={{ right: 24, top: 145 }}>
                <span ref={spin2Ref} style={{ display: "inline-flex" }}>
                  <Loader2 className="w-[9px] h-[9px]" aria-hidden="true" />
                </span>
                {currentAgent.status}
              </div>

              <div className="found" ref={gfoundRef} style={{ left: 103, top: 174, width: 224 }}>
                <p>{currentAgent.replies[0]} ✅</p>
                <p>{currentAgent.replies[1]}</p>
                <p>{currentAgent.replies[2]}</p>
              </div>
            </div>

            <div id="intg" className="intg-wrap">
              <div className="ints" ref={intsWrapRef}>
                {INITIAL_INTEGRATIONS.map((item) => {
                  const isConnected = connectedIntegrations[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="int"
                      onClick={() => setIntegrationsModalOpen(true)}
                      aria-label={`${item.name}: ${isConnected ? item.detail : "Connect"}`}
                    >
                      <span className="ic">
                        {item.id === "websites" ? (
                          <Globe className="w-[19px] h-[19px]" aria-hidden="true" />
                        ) : item.id === "gmail" ? (
                          <Mail className="w-[19px] h-[19px]" aria-hidden="true" />
                        ) : (
                          <BrandGlyph name={item.id} />
                        )}
                      </span>
                      <div>
                        <b>{item.name}</b>
                        <small>{isConnected ? item.detail : "Ready to connect"}</small>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="wire" ref={wireRef} />

              <div className="ai" ref={aiRef}>
                <div>
                  <span className="cl">
                    <BrandGlyph name="claude" />
                  </span>
                  <span>
                    <BrandGlyph name="openai" />
                  </span>
                  <span>
                    <BrandGlyph name="gemini" />
                  </span>
                </div>
              </div>
            </div>

            <div className="rockfg" ref={rockfgRef} />
          </section>
        </div>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
        selectedAgentLabel={currentAgent.label}
      />

      <McpConfigModal
        open={mcpModalOpen}
        onClose={() => setMcpModalOpen(false)}
        agentLabel={currentAgent.label}
      />

      <IntegrationsModal
        open={integrationsModalOpen}
        onClose={() => setIntegrationsModalOpen(false)}
        integrations={INITIAL_INTEGRATIONS}
        connectedMap={connectedIntegrations}
        onToggleIntegration={(id) =>
          setConnectedIntegrations((prev) => ({ ...prev, [id]: !prev[id] }))
        }
      />
    </div>
  );
}

export default FlooLandingScroll;
