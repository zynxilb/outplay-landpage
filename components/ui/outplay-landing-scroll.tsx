import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, LayoutGrid, Mail, User } from "lucide-react";
import {
  AGENT_PRESETS,
  computeScrollTimeline,
  computeTrackScrollProgress,
  computeViewportFit,
  easeInOutCubic,
  getWindowScrollTopForTrackFraction,
  INTRO_DURATION_SEC,
  segmentProgress,
} from "@/lib/outplay-scroll-math";

import { BrandGlyph } from "@/components/ui/outplay-icons";
import { WaitlistModal } from "@/components/ui/outplay-dialogs";
import { OutplayAnalyzeDemo } from "@/components/ui/outplay-analyze-demo";

const COMPACT_STORY_DISTANCE = 1650;

/**
 * Outplay landing scroll stage: pure black editorial hero that folds into
 * a header on scroll while keeping the scroll story and canvas mechanics intact.
 */
export interface OutplayLandingScrollProps {
  className?: string;
  dir?: "ltr" | "rtl";
}

const SCOPED_CSS = `
.outplay-lp{--ink:#141414}
.outplay-lp *{box-sizing:border-box}
.outplay-lp{position:relative;width:100%;overflow-x:clip;background:#000000}
.outplay-lp-body{width:100%;min-height:calc(${COMPACT_STORY_DISTANCE}px + 100svh);margin:0;position:relative;font-family:'DM Sans',system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;letter-spacing:-.01em;background:#000000}
.outplay-lp[data-lang="ar"] .outplay-lp-body{font-family:'IBM Plex Sans Arabic','DM Sans',system-ui,sans-serif;letter-spacing:0}
.outplay-lp .stage{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;background:#000000;z-index:1}
.outplay-lp svg.i{width:1em;height:1em;fill:currentColor;display:block}
.outplay-lp .serif{font-family:'Fraunces',Georgia,serif;font-variation-settings:'opsz' 72;font-weight:450;letter-spacing:-.04em}
.outplay-lp .nav{position:absolute;inset:0 0 auto 0;height:110px;z-index:5}
.outplay-lp .logo{position:absolute;left:44px;top:39px;display:flex;align-items:center;color:#F5F5F5;text-decoration:none;background:transparent;border:0;padding:0;cursor:pointer}
.outplay-lp[dir="rtl"] .logo{left:auto;right:44px}
.outplay-lp .outplay-wm{font-size:24px;font-weight:500;letter-spacing:-.04em;color:#F5F5F5;line-height:1}
.outplay-lp .pill{position:absolute;left:50%;transform:translateX(-50%);top:26px;height:56px;padding:4px;display:flex;gap:5px;background:#0A0A0A;border:1px solid #262626;border-radius:13px}
.outplay-lp .pb{width:46px;height:46px;border-radius:10px;display:grid;place-items:center;font-size:14px;color:#A1A1AA;cursor:pointer;transition:background .2s,color .2s;border:0;background:transparent}
.outplay-lp .pb:hover{background:#161616;color:#F5F5F5}
.outplay-lp .pb.on{background:#F02D36;color:#F5F5F5;font-size:18px}
.outplay-lp .pb.soft{background:#141414}
.outplay-lp .nav-actions{position:absolute;right:44px;top:30px;display:flex;align-items:center;gap:10px;direction:ltr}
.outplay-lp[dir="rtl"] .nav-actions{right:auto;left:44px;flex-direction:row-reverse}
.outplay-lp .lang-switch{height:48px;padding:4px;display:flex;align-items:center;gap:2px;background:#0A0A0A;border:1px solid #262626;border-radius:8px;direction:ltr}
.outplay-lp .lang-btn{height:38px;padding:0 12px;border-radius:5px;border:0;background:transparent;color:#A1A1AA;font-size:12px;font-weight:500;cursor:pointer;transition:background .2s,color .2s;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center}
.outplay-lp .lang-btn[data-lang-opt="ar"]{font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;letter-spacing:0;font-size:12.5px}
.outplay-lp .lang-btn:hover{color:#F5F5F5}
.outplay-lp .lang-btn.on{background:#F5F5F5;color:#000000}
.outplay-lp .wl{min-width:120px;padding:0 18px;height:48px;border-radius:8px;background:#0A0A0A;border:1px solid #262626;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:500;color:#F5F5F5;cursor:pointer;transition:background .2s,border-color .2s;white-space:nowrap}
.outplay-lp .wl:hover{background:#161616;border-color:#3a3a3a}
.outplay-lp .hero{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:0;overflow:hidden;background:#000000;z-index:2}
.outplay-lp .scene{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:50% 100%}
.outplay-lp .hero-stack{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:88px 24px 64px;text-align:center;z-index:4;pointer-events:none}
.outplay-lp .h1{margin:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center;max-width:1080px}
.outplay-lp .h1 span,.outplay-lp .h2 span{display:block}
.outplay-lp .h1-brand{font-size:clamp(68px,8.2vw,122px);line-height:.96;font-weight:500;letter-spacing:-.045em;color:#F5F5F5}
.outplay-lp .h1-tagline{font-family:'Fraunces',Georgia,serif;font-variation-settings:'opsz' 72;font-weight:400;letter-spacing:-.025em;font-size:clamp(24px,2.5vw,36px);line-height:1.18;color:#D4D7DF;max-width:780px;text-wrap:balance}
.outplay-lp[data-lang="ar"] .h1-tagline{font-family:'IBM Plex Sans Arabic','DM Sans',system-ui,sans-serif;font-weight:600;letter-spacing:0;font-size:clamp(24px,2.45vw,35px);line-height:1.3}
.outplay-lp .hero-desc{margin:20px auto 0;max-width:600px;padding:0;text-align:center;font-size:clamp(15px,1.15vw,17px);line-height:1.58;color:#9DA2AE;letter-spacing:-.005em}
.outplay-lp[data-lang="ar"] .hero-desc{letter-spacing:0;line-height:1.72;font-size:clamp(15.5px,1.2vw,17.5px);max-width:580px}
.outplay-lp .cta-group{margin:34px auto 0;width:max-content;max-width:100%;display:flex;align-items:center;justify-content:center;gap:12px;pointer-events:auto}
.outplay-lp .cta{width:max-content;min-width:168px;padding:0 28px;height:52px;border-radius:9px;background:#D61F29;color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;font-size:14.5px;font-weight:600;cursor:pointer;border:1px solid #F02D36;box-shadow:0 10px 28px -12px rgba(240,45,54,.65);transition:background .2s,color .2s,border-color .2s,box-shadow .2s,transform .2s;white-space:nowrap}
.outplay-lp .cta:hover{background:#F02D36;border-color:#FF525A;box-shadow:0 12px 34px -10px rgba(240,45,54,.8);transform:translateY(-1px)}
.outplay-lp .cta-secondary{width:max-content;padding:0 22px;height:52px;border-radius:9px;background:#0A0A0A;color:#D4D4D8;display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:500;cursor:pointer;border:1px solid #262626;transition:background .2s,color .2s,border-color .2s;white-space:nowrap}
.outplay-lp .cta-secondary:hover{background:#161616;color:#F5F5F5;border-color:rgba(240,45,54,.55)}
.outplay-lp .h2{position:absolute;left:0;right:0;top:58%;transform:translateY(-50%);max-width:920px;margin:0 auto;padding:0 24px;text-align:center;color:#F5F5F5;text-wrap:balance;z-index:4;opacity:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:10px}
.outplay-lp .h2-brand{font-size:clamp(34px,3.8vw,52px);line-height:1;letter-spacing:-.04em;color:#F5F5F5}
.outplay-lp .h2-tagline{font-family:'Fraunces',Georgia,serif;font-variation-settings:'opsz' 72;font-weight:400;letter-spacing:-.02em;font-size:clamp(16px,1.55vw,21px);line-height:1.25;color:#B8BBC6}
.outplay-lp[data-lang="ar"] .h2-tagline{font-family:'IBM Plex Sans Arabic','DM Sans',system-ui,sans-serif;font-weight:500;letter-spacing:0;line-height:1.4}
.outplay-lp .video-stage{position:absolute;inset:0;width:100%;height:100%;background:#000000;z-index:3;opacity:0;visibility:hidden;pointer-events:none;overflow:hidden;will-change:opacity}
.outplay-lp .intro-video{width:100%;height:100%;object-fit:cover;display:block;background:#000000}
.outplay-lp .video-scrim-top{position:absolute;inset:0 0 auto 0;height:124px;background:linear-gradient(to bottom,rgba(0,0,0,.48),rgba(0,0,0,0));pointer-events:none;z-index:1}
.outplay-lp .video-scrim-bottom{position:absolute;inset:auto 0 0 0;height:140px;background:linear-gradient(to top,rgba(0,0,0,.55),rgba(0,0,0,0));pointer-events:none;z-index:1}
.outplay-lp .video-cue{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);z-index:2;display:inline-flex;align-items:center;gap:4px;padding:6px;border-radius:999px;background:rgba(10,10,10,.62);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);max-width:calc(100% - 28px);white-space:nowrap}
.outplay-lp .video-cue-btn{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 16px;border-radius:999px;border:0;background:transparent;color:#F5F5F5;font-size:13px;font-weight:500;cursor:pointer;transition:background .2s,color .2s;white-space:nowrap}
.outplay-lp .video-cue-btn:hover{background:rgba(255,255,255,.12)}
.outplay-lp .video-cue-btn.primary{background:#F5F5F5;color:#000000;font-weight:600}
.outplay-lp .video-cue-btn.primary:hover{background:#FFFFFF}
.outplay-lp .video-cue-divider{width:1px;height:16px;background:rgba(255,255,255,.22);flex-shrink:0}
.outplay-lp .cue-chevron{animation:cueBob 1.7s ease-in-out infinite}
@keyframes cueBob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
.outplay-lp .hint{position:absolute;left:0;right:0;margin:0 auto;bottom:14px;width:20px;height:28px;border:2px solid rgba(245,245,245,.4);border-radius:12px;z-index:5;opacity:0;pointer-events:none}
.outplay-lp .hint i{position:absolute;left:50%;top:6px;width:3px;height:6px;margin-left:-1.5px;border-radius:2px;background:#F5F5F5;animation:wheel 1.6s cubic-bezier(.5,0,.3,1) infinite}
.outplay-lp .hint-dark{position:absolute;left:0;right:0;margin:0 auto;bottom:22px;width:20px;height:28px;border:2px solid rgba(10,10,10,.36);border-radius:12px;z-index:3;opacity:0;pointer-events:none;transition:opacity .18s ease}
.outplay-lp .hint-dark i{position:absolute;left:50%;top:6px;width:3px;height:6px;margin-left:-1.5px;border-radius:2px;background:#0A0A0A;animation:wheel 1.6s cubic-bezier(.5,0,.3,1) infinite}
@keyframes wheel{0%{transform:translateY(0);opacity:0}25%{opacity:1}70%{transform:translateY(9px);opacity:0}100%{opacity:0}}
.outplay-lp .closing-cta{position:absolute;left:0;right:0;z-index:1;overflow:hidden;background:#ffffff;color:#0A0A0A;opacity:0;pointer-events:none;will-change:opacity}
.outplay-lp .closing-beat{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;will-change:opacity,transform,filter}
.outplay-lp .closing-title{margin:0;font-family:'Fraunces',Georgia,serif;font-variation-settings:'opsz' 72;font-weight:500;letter-spacing:-.035em;font-size:clamp(36px,4.2vw,60px);line-height:1.06;color:#0A0A0A;text-wrap:balance;max-width:780px}
.outplay-lp[data-lang="ar"] .closing-title{font-family:'IBM Plex Sans Arabic','DM Sans',system-ui,sans-serif;font-weight:700;letter-spacing:0;font-size:clamp(32px,3.8vw,52px);line-height:1.22}
.outplay-lp .closing-sub{margin:14px auto 0;max-width:480px;font-size:clamp(15px,1.2vw,17px);line-height:1.55;color:#52525B}
.outplay-lp[data-lang="ar"] .closing-sub{letter-spacing:0;line-height:1.7}
.outplay-lp .closing-actions{margin-top:28px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px}
.outplay-lp .closing-btn-primary{min-width:168px;height:52px;padding:0 28px;border-radius:10px;border:1px solid #0A0A0A;background:#0A0A0A;color:#FFFFFF;font-size:14.5px;font-weight:600;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;transition:background .2s,border-color .2s;white-space:nowrap}
.outplay-lp .closing-btn-primary:hover{background:#F02D36;border-color:#F02D36}
.outplay-lp .closing-btn-secondary{height:52px;padding:0 20px;border-radius:10px;border:1px solid #D4D4D8;background:#FFFFFF;color:#18181B;font-size:14px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;transition:border-color .2s,background .2s;white-space:nowrap}
.outplay-lp .closing-btn-secondary:hover{border-color:#0A0A0A;background:#F4F4F5}
@media (min-width:768px) and (max-width:1279px), (min-width:768px) and (max-height:839px){
  .outplay-lp .hero-stack{padding:84px 24px 56px}
  .outplay-lp .h1{gap:16px}
  .outplay-lp .h1-brand{font-size:clamp(56px,7.2vw,96px)}
  .outplay-lp .h1-tagline{font-size:clamp(22px,2.35vw,31px)}
  .outplay-lp[data-lang="ar"] .h1-tagline{font-size:clamp(22px,2.35vw,31px)}
  .outplay-lp .hero-desc{margin-top:16px;font-size:clamp(14.5px,1.25vw,16.5px)}
  .outplay-lp .cta-group{margin-top:26px;gap:10px}
  .outplay-lp .cta,.outplay-lp .cta-secondary{height:48px}
}
@media (max-width:960px){
  .outplay-lp .nav{height:146px}
  .outplay-lp .pill{display:flex;top:88px;left:50%;transform:translateX(-50%);height:48px;padding:4px;gap:4px;border-radius:12px;max-width:calc(100% - 32px)}
  .outplay-lp .pb{width:40px;height:38px;border-radius:9px}
  .outplay-lp .hero-stack{padding-top:156px}
}
@media (max-width:767px){
  .outplay-lp-body{width:100%!important}
  .outplay-lp .nav{height:122px}
  .outplay-lp .logo{left:16px;top:24px}
  .outplay-lp[dir="rtl"] .logo{left:auto;right:16px}
  .outplay-lp .outplay-wm{font-size:21px}
  .outplay-lp .pill{display:flex;top:66px;left:50%;transform:translateX(-50%);height:44px;padding:3px;gap:4px;border-radius:11px;max-width:calc(100% - 24px)}
  .outplay-lp .pb{width:38px;height:36px;border-radius:8px;font-size:13px}
  .outplay-lp .pb.on{font-size:16px}
  .outplay-lp .nav-actions{right:16px;top:18px;gap:6px}
  .outplay-lp[dir="rtl"] .nav-actions{right:auto;left:16px}
  .outplay-lp .lang-switch{height:38px;padding:3px;border-radius:7px}
  .outplay-lp .lang-btn{height:30px;padding:0 9px;font-size:11px}
  .outplay-lp .lang-btn[data-lang-opt="ar"]{font-size:11.5px}
  .outplay-lp .wl{min-width:auto;height:38px;padding:0 12px;font-size:11.5px;border-radius:7px}
  .outplay-lp .hero-stack{padding:128px 20px 56px}
  .outplay-lp .h1{gap:12px}
  .outplay-lp .h1-brand{font-size:56px}
  .outplay-lp .h1-tagline{font-size:20px;line-height:1.28}
  .outplay-lp[data-lang="ar"] .h1-tagline{font-size:21px;line-height:1.38}
  .outplay-lp .hero-desc{margin-top:16px;font-size:14.5px;line-height:1.58;max-width:340px}
  .outplay-lp[data-lang="ar"] .hero-desc{font-size:15px;line-height:1.72}
  .outplay-lp .cta-group{margin-top:28px;gap:10px}
  .outplay-lp .cta{min-width:136px;height:46px;padding:0 20px;font-size:13.5px}
  .outplay-lp .cta-secondary{height:46px;padding:0 16px;font-size:13.5px}
  .outplay-lp .h2{top:56%;gap:6px;padding:0 18px}
  .outplay-lp .h2-brand{font-size:28px}
  .outplay-lp .h2-tagline{font-size:14.5px}
  .outplay-lp .intro-video{object-fit:contain}
  .outplay-lp .video-cue{bottom:22px;padding:5px;gap:2px}
  .outplay-lp .video-cue-btn{height:34px;padding:0 12px;font-size:12px;gap:5px}
  .outplay-lp .closing-title{font-size:34px}
  .outplay-lp[data-lang="ar"] .closing-title{font-size:32px}
  .outplay-lp .closing-sub{font-size:14.5px;margin-top:10px}
  .outplay-lp .closing-actions{margin-top:22px;gap:10px}
  .outplay-lp .closing-btn-primary,.outplay-lp .closing-btn-secondary{height:46px;padding:0 20px;font-size:13.5px}
  .outplay-lp .hint{bottom:18px}
}
@media (max-width:767px) and (max-height:700px){
  .outplay-lp .hero-stack{padding:118px 18px 46px}
  .outplay-lp .h1{gap:10px}
  .outplay-lp .h1-brand{font-size:48px}
  .outplay-lp .h1-tagline{font-size:18px}
  .outplay-lp[data-lang="ar"] .h1-tagline{font-size:19px}
  .outplay-lp .hero-desc{margin-top:12px;font-size:14px}
  .outplay-lp .cta-group{margin-top:22px;gap:8px}
  .outplay-lp .cta,.outplay-lp .cta-secondary{height:42px;font-size:13px}
  .outplay-lp .video-cue{bottom:16px}
  .outplay-lp .hint{bottom:12px}
}
@media (prefers-reduced-motion:reduce){
  .outplay-lp .cue-chevron,.outplay-lp .hint i,.outplay-lp .hint-dark i{animation:none}
}
`;

type LandingLang = "en" | "ar";

const INTRO_VIDEOS: Record<LandingLang, string> = {
  en: "/assets/aistudio/outplay-intro-en-hero__1__35014162.mp4",
  ar: "/assets/aistudio/outplay-intro-ar-hero_dfcc7fe9.mp4",
};

const TEAM_EMAIL = "indense7@gmail.com";

interface LandingCopy {
  navAria: string;
  logoAria: string;
  channelsAria: string;
  langSwitchAria: string;
  getStarted: string;
  tagline: string;
  description: string;
  analyzeCta: string;
  exploreCta: string;
  continueScrolling: string;
  exploreOutplayCue: string;
  videoAria: string;
  closingTitle: string;
  closingSub: string;
  closingPrimaryCta: string;
  teamTitle: string;
  teamSub: string;
  teamGmailCta: string;
  teamEmailCopied: string;
  teamEmailSubject: string;
}

const LANDING_COPY: Record<LandingLang, LandingCopy> = {
  en: {
    navAria: "Primary navigation",
    logoAria: "Outplay — back to top",
    channelsAria: "Workspace channels",
    langSwitchAria: "Select language",
    getStarted: "Get started",
    tagline: "Chess is not just a game. It’s a world.",
    description:
      "Play, learn, analyze, compete, and connect. Everything that makes chess worth playing, brought together in one place.",
    analyzeCta: "Analyze",
    exploreCta: "Explore Outplay",
    continueScrolling: "Continue scrolling",
    exploreOutplayCue: "Explore Outplay",
    videoAria: "Outplay brand introduction video",
    closingTitle: "Ready to begin?",
    closingSub: "Sign in to continue your Outplay experience.",
    closingPrimaryCta: "Start now",
    teamTitle: "Want to join the Outplay team?",
    teamSub: "Send us a message and tell us about yourself and what you build.",
    teamGmailCta: "Send via Gmail",
    teamEmailCopied: "Copied",
    teamEmailSubject: "Joining the Outplay team",
  },
  ar: {
    navAria: "التنقل الرئيسي",
    logoAria: "Outplay — العودة للأعلى",
    channelsAria: "قنوات المجتمع",
    langSwitchAria: "اختيار اللغة",
    getStarted: "ابدأ الآن",
    tagline: "الشطرنج ليس مجرد لعبة. إنه عالم.",
    description:
      "العب، تعلّم، حلّل، نافس، وتواصل. كل ما يجعل الشطرنج يستحق اللعب، في مكان واحد.",
    analyzeCta: "حلّل مباراتك",
    exploreCta: "استكشف Outplay",
    continueScrolling: "كمّل التمرير",
    exploreOutplayCue: "استكشف أوتبلاي",
    videoAria: "فيديو تعريفي لمنصة أوتبلاي",
    closingTitle: "جاهز تبدأ؟",
    closingSub: "سجّل دخولك وابدأ تجربتك مع أوتبلاي.",
    closingPrimaryCta: "ابدأ الآن",
    teamTitle: "عايز تنضم لفريق أوتبلاي؟",
    teamSub: "ابعتلنا رسالة وعرّفنا بنفسك وباللي بتبنيه.",
    teamGmailCta: "أرسل عبر جيميل",
    teamEmailCopied: "تم النسخ",
    teamEmailSubject: "الانضمام إلى فريق أوتبلاي",
  },
};

export function OutplayLandingScroll({ className = "", dir }: OutplayLandingScrollProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Refs driven at 60fps by the scroll-story renderer without React re-renders
  const heroRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const analyzeBtnRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const videoStageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wasVideoVisibleRef = useRef(false);
  const h2Ref = useRef<HTMLHeadingElement>(null);
  const closingRef = useRef<HTMLElement>(null);
  const closingBeatARef = useRef<HTMLDivElement>(null);
  const closingBeatBRef = useRef<HTMLDivElement>(null);
  const closingHintRef = useRef<HTMLDivElement>(null);

  const [activeChannel, setActiveChannel] = useState<string>("grid");
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [analyzeOpen, setAnalyzeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lang, setLang] = useState<LandingLang>(() => {
    if (dir === "rtl") return "ar";
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("outplay-lang");
        if (stored === "ar" || stored === "en") return stored;
      } catch {
        // Ignore storage access errors in restricted contexts.
      }
    }
    return "en";
  });

  const isAr = lang === "ar";
  const resolvedDir: "ltr" | "rtl" = isAr ? "rtl" : "ltr";
  const copy = LANDING_COPY[lang];

  useEffect(() => {
    try {
      window.localStorage.setItem("outplay-lang", lang);
    } catch {
      // Ignore storage access errors.
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = resolvedDir;
  }, [lang, resolvedDir]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.load();
    if (wasVideoVisibleRef.current) {
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is ready.
      }
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }
  }, [lang]);

  const currentAgent = AGENT_PRESETS.claude;

  const scrollToFraction = (fraction: number) => {
    const pg = bodyRef.current;
    if (!pg) return;
    const stageH = fitRef.current.stageHeight || window.innerHeight;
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

    let lockedTouchHeight = 0;
    let lastTouchWidth = 0;
    let lastAppliedWidth = 0;
    let lastAppliedHeight = 0;

    const fit = () => {
      const rawW = document.documentElement.clientWidth || window.innerWidth || el.clientWidth;
      const rawH = window.innerHeight || document.documentElement.clientHeight || 900;
      const isCoarsePointer =
        typeof window !== "undefined" &&
        Boolean(window.matchMedia?.("(pointer: coarse)").matches);
      const isTouchViewport = rawW < 768 || isCoarsePointer;

      // Stabilize scroll-track height against browser URL-bar collapse/expand on BOTH phones
      // and touch tablets (e.g., Galaxy Tab A9+ >= 768px), while updating on orientation or large resizes.
      let effectiveTrackH = rawH;
      if (isTouchViewport) {
        if (
          Math.abs(rawW - lastTouchWidth) > 2 ||
          lockedTouchHeight === 0 ||
          Math.abs(rawH - lockedTouchHeight) > 180
        ) {
          lockedTouchHeight = rawH;
          lastTouchWidth = rawW;
        }
        effectiveTrackH = lockedTouchHeight;
      } else {
        lockedTouchHeight = 0;
        lastTouchWidth = 0;
      }

      const nextFit = computeViewportFit(rawW, effectiveTrackH);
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
      pg.style.height = `${COMPACT_STORY_DISTANCE + nextFit.stageHeight}px`;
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

    const renderFrame = (t: number, s: number) => {
      const liveW = stageRef.current?.clientWidth || fitRef.current.stageWidth;
      const liveH = stageRef.current?.clientHeight || fitRef.current.stageHeight;
      const liveIsMobile = liveW < 768;
      const f = computeScrollTimeline(t, s, liveW, liveH, liveIsMobile);

      if (stageRef.current) {
        stageRef.current.style.background = s > 0.265 ? "#ffffff" : "#000000";
      }

      if (heroRef.current) {
        if (s <= 0.27) {
          heroRef.current.style.left = "0px";
          heroRef.current.style.top = "0px";
          heroRef.current.style.width = "100%";
          heroRef.current.style.height = "100%";
          heroRef.current.style.borderRadius = "0px";
        } else {
          heroRef.current.style.left = `${f.heroLeftPx.toFixed(1)}px`;
          heroRef.current.style.top = `${f.heroTopPx.toFixed(1)}px`;
          heroRef.current.style.width = `${f.heroWidthPx.toFixed(1)}px`;
          heroRef.current.style.height = `${f.heroHeightPx.toFixed(1)}px`;
          heroRef.current.style.borderRadius = `${f.heroRadiusPx.toFixed(1)}px`;
        }
      }
      if (navRef.current) navRef.current.style.opacity = f.navOpacity.toFixed(3);
      if (pillRef.current) {
        const pillHide = easeInOutCubic(segmentProgress(s, 0.25, 0.32));
        const pillOpacity = 1 - pillHide;
        pillRef.current.style.opacity = pillOpacity.toFixed(3);
        pillRef.current.style.visibility = pillOpacity > 0.01 ? "visible" : "hidden";
        pillRef.current.style.pointerEvents = pillOpacity > 0.1 ? "auto" : "none";
      }
      if (logoRef.current) logoRef.current.style.transform = `scale(${f.logoScale.toFixed(3)})`;

      if (h1Ref.current) {
        const lines = Array.from(h1Ref.current.children) as HTMLElement[];
        lines.forEach((line, idx) => {
          if (f.h1Lines[idx]) applyBlur(line, f.h1Lines[idx]);
        });
      }
      applyBlur(descRef.current, f.h1Lines[2]);
      applyBlur(ctaRef.current, f.cta);

      if (videoStageRef.current) {
        const isVideoActive = f.chessboardVisible && f.chessboardOpacity > 0.05;
        videoStageRef.current.style.opacity = f.chessboardOpacity.toFixed(3);
        videoStageRef.current.style.visibility = f.chessboardVisible ? "visible" : "hidden";
        videoStageRef.current.style.pointerEvents = isVideoActive ? "auto" : "none";

        const vid = videoRef.current;
        if (vid && !prefersReducedMotion) {
          if (isVideoActive && !wasVideoVisibleRef.current) {
            wasVideoVisibleRef.current = true;
            try {
              vid.currentTime = 0;
            } catch {
              // Ignore seek errors before metadata is ready.
            }
            const playPromise = vid.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => {});
            }
          } else if (!isVideoActive && wasVideoVisibleRef.current) {
            wasVideoVisibleRef.current = false;
            vid.pause();
          }
        }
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

      if (closingRef.current) {
        closingRef.current.style.top = `${f.splitTopPx.toFixed(1)}px`;
        closingRef.current.style.height = `${f.splitHeightPx.toFixed(1)}px`;
        closingRef.current.style.opacity = f.panelOpacity.toFixed(3);
        closingRef.current.style.pointerEvents = f.panelOpacity > 0.2 ? "auto" : "none";
      }
      const closingSw = easeInOutCubic(segmentProgress(s, 0.57, 0.66));
      const beatAOpacity = f.panelOpacity * (1 - closingSw);
      const beatBOpacity = f.panelOpacity * closingSw;

      if (closingBeatARef.current) {
        const beatAVisible = beatAOpacity > 0.08;
        closingBeatARef.current.style.opacity = beatAOpacity.toFixed(3);
        closingBeatARef.current.style.transform = `translateY(${((1 - f.panelOpacity) * 10 - closingSw * 14).toFixed(2)}px)`;
        closingBeatARef.current.style.filter = `blur(${(closingSw * 8).toFixed(2)}px)`;
        closingBeatARef.current.style.pointerEvents = beatAVisible ? "auto" : "none";
        closingBeatARef.current.style.visibility = beatAOpacity > 0.01 ? "visible" : "hidden";
      }
      if (closingBeatBRef.current) {
        const beatBVisible = beatBOpacity > 0.08;
        closingBeatBRef.current.style.opacity = beatBOpacity.toFixed(3);
        closingBeatBRef.current.style.transform = `translateY(${((1 - closingSw) * 14).toFixed(2)}px)`;
        closingBeatBRef.current.style.filter = `blur(${((1 - closingSw) * 8).toFixed(2)}px)`;
        closingBeatBRef.current.style.pointerEvents = beatBVisible ? "auto" : "none";
        closingBeatBRef.current.style.visibility = beatBOpacity > 0.01 ? "visible" : "hidden";
      }
      if (closingHintRef.current) {
        closingHintRef.current.style.opacity = beatAOpacity.toFixed(3);
      }
    };

    const readTrackProgress = () => {
      const stageH = fitRef.current.stageHeight;
      return computeTrackScrollProgress(pg.getBoundingClientRect().top, pg.offsetHeight, stageH);
    };

    let sTarget = readTrackProgress();
    let sCurrent = sTarget;
    // If refreshed mid-scroll, start settled so hero/chessboard render synchronously with zero flash.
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

    const handleOrientationChange = () => {
      lockedTouchHeight = 0;
      lastTouchWidth = 0;
      lastAppliedWidth = 0;
      lastAppliedHeight = 0;
      handleResize();
    };

    // Synchronous initial paint before first rAF tick to prevent flash on reload while scrolled.
    renderFrame(skipIntro ? INTRO_DURATION_SEC + 1 : 0, sCurrent);

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientationChange);
    window.visualViewport?.addEventListener("resize", handleResize);
    window.addEventListener("pageshow", handlePageShow);
    if (!skipIntro) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.visualViewport?.removeEventListener("resize", handleResize);
      window.removeEventListener("pageshow", handlePageShow);
      ro.disconnect();
    };
  }, [dir]);

  return (
    <div
      ref={scrollerRef}
      className={`outplay-lp ${className}`}
      data-testid="outplay-landing-scroll"
      data-lang={lang}
      dir={resolvedDir}
      lang={lang}
    >
      <style>{SCOPED_CSS}</style>

      <div ref={bodyRef} className="outplay-lp-body">
        <div ref={stageRef} className="stage">
          <section className="hero" ref={heroRef}>
            <div className="scene" ref={sceneRef} />

            <div
              className="video-stage"
              ref={videoStageRef}
              data-testid="outplay-intro-video-stage"
            >
              <video
                ref={videoRef}
                className="intro-video"
                src={INTRO_VIDEOS[lang]}
                muted
                loop
                playsInline
                preload="auto"
                aria-label={copy.videoAria}
                data-testid="outplay-intro-video"
              />
              <div className="video-scrim-top" aria-hidden="true" />
              <div className="video-scrim-bottom" aria-hidden="true" />
              <div className="video-cue" data-testid="video-overlay-cue">
                <button
                  type="button"
                  className="video-cue-btn"
                  data-testid="video-continue-scrolling"
                  onClick={() => scrollToFraction(0.5)}
                >
                  <span>{copy.continueScrolling}</span>
                  <ChevronDown className="w-4 h-4 cue-chevron" aria-hidden="true" />
                </button>
                <span className="video-cue-divider" aria-hidden="true" />
                <button
                  type="button"
                  className="video-cue-btn primary"
                  data-testid="video-explore-outplay"
                  onClick={() => setAnalyzeOpen(true)}
                >
                  {copy.exploreOutplayCue}
                </button>
              </div>
            </div>

            <nav className="nav" ref={navRef} aria-label={copy.navAria}>
              <button
                type="button"
                className="logo"
                ref={logoRef}
                onClick={() => scrollToFraction(0)}
                aria-label={copy.logoAria}
              >
                <span className="outplay-wm serif" dir="ltr">
                  Outplay
                </span>
              </button>

              <div className="pill" ref={pillRef} role="group" aria-label={copy.channelsAria}>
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

              <div className="nav-actions">
                <div
                  className="lang-switch"
                  role="group"
                  aria-label={copy.langSwitchAria}
                  data-testid="lang-switch"
                >
                  <button
                    type="button"
                    data-lang-opt="en"
                    className={`lang-btn ${lang === "en" ? "on" : ""}`}
                    aria-pressed={lang === "en"}
                    data-testid="lang-btn-en"
                    onClick={() => setLang("en")}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    data-lang-opt="ar"
                    className={`lang-btn ${lang === "ar" ? "on" : ""}`}
                    aria-pressed={lang === "ar"}
                    data-testid="lang-btn-ar"
                    onClick={() => setLang("ar")}
                  >
                    عربي
                  </button>
                </div>

                <button
                  type="button"
                  className="wl"
                  onClick={() => setWaitlistOpen(true)}
                >
                  {copy.getStarted}
                </button>
              </div>
            </nav>

            <div className="hero-stack">
              <h1 className="h1" ref={h1Ref}>
                <span className="h1-brand serif" dir="ltr">
                  Outplay
                </span>
                <span className="h1-tagline">{copy.tagline}</span>
              </h1>

              <p className="hero-desc" ref={descRef}>
                {copy.description}
              </p>

              <div className="cta-group" ref={ctaRef}>
                <button
                  ref={analyzeBtnRef}
                  type="button"
                  className="cta"
                  data-testid="hero-analyze-cta"
                  onClick={() => setAnalyzeOpen(true)}
                >
                  {copy.analyzeCta}
                </button>
                <button
                  type="button"
                  className="cta-secondary"
                  data-testid="hero-explore-cta"
                  onClick={() => scrollToFraction(0.21)}
                >
                  {copy.exploreCta}
                </button>
              </div>
            </div>

            <div className="hint" ref={hintRef} aria-hidden="true">
              <i />
            </div>

            <h2 className="h2" ref={h2Ref}>
              <span className="h2-brand serif" dir="ltr">
                Outplay
              </span>
              <span className="h2-tagline">{copy.tagline}</span>
            </h2>
          </section>

          <section
            className="closing-cta"
            ref={closingRef}
            data-testid="closing-cta-section"
          >
            <div
              className="closing-beat"
              ref={closingBeatARef}
              data-testid="closing-beat-ready"
            >
              <h2 className="closing-title">{copy.closingTitle}</h2>
              <p className="closing-sub">{copy.closingSub}</p>
              <div className="closing-actions">
                <button
                  type="button"
                  className="closing-btn-primary"
                  data-testid="closing-start-btn"
                >
                  {copy.closingPrimaryCta}
                </button>
              </div>
            </div>

            <div
              className="closing-beat"
              ref={closingBeatBRef}
              data-testid="closing-beat-team"
            >
              <h2 className="closing-title">{copy.teamTitle}</h2>
              <p className="closing-sub">{copy.teamSub}</p>
              <div className="closing-actions">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TEAM_EMAIL)}&su=${encodeURIComponent(copy.teamEmailSubject)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="closing-btn-primary"
                  data-testid="join-team-gmail-btn"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.teamGmailCta}</span>
                </a>
                <button
                  type="button"
                  className="closing-btn-secondary"
                  dir="ltr"
                  data-testid="join-team-copy-email"
                  onClick={() => {
                    navigator.clipboard?.writeText(TEAM_EMAIL).catch(() => {});
                    setCopiedEmail(true);
                    window.setTimeout(() => setCopiedEmail(false), 2000);
                  }}
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{copy.teamEmailCopied}</span>
                    </>
                  ) : (
                    <span>{TEAM_EMAIL}</span>
                  )}
                </button>
              </div>
            </div>

            <div
              className="hint-dark"
              ref={closingHintRef}
              data-testid="closing-scroll-hint"
              aria-hidden="true"
            >
              <i />
            </div>
          </section>
        </div>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
        selectedAgentLabel={currentAgent.label}
        lang={lang}
      />

      <OutplayAnalyzeDemo
        open={analyzeOpen}
        onClose={() => setAnalyzeOpen(false)}
        returnFocusRef={analyzeBtnRef}
        lang={lang}
      />
    </div>
  );
}

export default OutplayLandingScroll;
