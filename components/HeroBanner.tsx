"use client";

import React from "react";
import { GraduationCap, ArrowRight, ShieldCheck, Users, Clock, Calendar, Sparkles } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface HeroBannerProps {
  onApply: () => void;
  onAdmit: () => void;
  onResult: () => void;
}

const banglaDigits: { [key: string]: string } = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

function toBanglaNumber(val?: string | number): string {
  if (val === undefined || val === null || val === "") return "১";
  return String(val).replace(/[0-9]/g, (d) => banglaDigits[d] || d);
}

function parseCustomFontSize(val?: string, type: "title" | "subtitle" | "badge" = "title"): string | undefined {
  if (!val) return undefined;
  const clean = val.trim().toLowerCase();
  if (!clean) return undefined;

  if (clean.includes("খুব বড়") || clean.includes("extra large") || clean.includes("xl")) {
    if (type === "title") return "3.75rem";
    if (type === "subtitle") return "1.5rem";
    if (type === "badge") return "1rem";
  }
  if (clean.includes("বড়") || clean.includes("large")) {
    if (type === "title") return "3.25rem";
    if (type === "subtitle") return "1.25rem";
    if (type === "badge") return "0.95rem";
  }
  if (clean.includes("মাঝারি") || clean.includes("medium") || clean.includes("normal")) {
    if (type === "title") return "2.5rem";
    if (type === "subtitle") return "1.125rem";
    if (type === "badge") return "0.875rem";
  }
  if (clean.includes("ছোট") || clean.includes("small")) {
    if (type === "title") return "1.75rem";
    if (type === "subtitle") return "0.875rem";
    if (type === "badge") return "0.75rem";
  }

  const pxMatch = clean.match(/(\d+(\.\d+)?)\s*(px|rem|em|pt|%)?/);
  if (pxMatch) {
    const num = pxMatch[1];
    const unit = pxMatch[3] || "px";
    return `${num}${unit}`;
  }

  return undefined;
}

export default function HeroBanner({ onApply, onAdmit, onResult }: HeroBannerProps) {
  const { settings } = useSettings();
  const rawBadge = settings.HeroBadge !== undefined ? settings.HeroBadge.trim() : "";
  const heroBadge = rawBadge;
  const heroTitle = settings.HeroTitle || "বৃত্তি পরীক্ষা ২০২৬ এর অনলাইন রেজিস্ট্রেশন চলছে";
  const heroSubtitle =
    settings.HeroSubtitle ||
    "প্রাথমিক ও মাধ্যমিক স্তরের (৪র্থ থেকে ৮ম শ্রেণী) শিক্ষার্থীদের সুপ্ত মেধা বিকাশ, শিক্ষা সহায়তা এবং উৎসাহ প্রদানের লক্ষ্যে প্রতি বছরের ন্যায় এবারও বর্ণাঢ্য মেধা বৃত্তি পরীক্ষার আয়োজন করা হয়েছে।";

  const badgeFontSize = parseCustomFontSize(settings.HeroBadgeSize, "badge");
  const titleFontSize = parseCustomFontSize(settings.HeroTitleSize, "title");
  const subtitleFontSize = parseCustomFontSize(settings.HeroSubtitleSize, "subtitle");

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-[#032e24] to-slate-950 text-white py-10 sm:py-14 md:py-16 px-4 transition-colors">
      {/* Decorative Subtle Ambient Mesh Lighting */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto text-center relative z-10 space-y-5">
        {/* Top Pill Badge */}
        {heroBadge ? (
          <div
            style={badgeFontSize ? { fontSize: badgeFontSize } : undefined}
            className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/[0.12] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-emerald-200 shadow-sm backdrop-blur-md"
          >
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <span>{heroBadge}</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
          </div>
        ) : null}

        {/* High-Impact Main Heading */}
        <h2
          style={titleFontSize ? { fontSize: titleFontSize, lineHeight: "1.2" } : undefined}
          className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white max-w-4xl mx-auto drop-shadow-sm"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-emerald-200">
            {heroTitle}
          </span>
        </h2>

        {/* Subtitle */}
        <p
          style={subtitleFontSize ? { fontSize: subtitleFontSize, lineHeight: "1.6" } : undefined}
          className="text-slate-300 text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed font-normal"
        >
          {heroSubtitle}
        </p>

        {/* Action Buttons Row */}
        <div className="pt-2 flex flex-wrap justify-center gap-3.5">
          <button
            onClick={onApply}
            className="group flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold px-7 py-3 rounded-2xl shadow-xl shadow-amber-500/20 hover:shadow-amber-500/35 transition-all duration-200 transform hover:-translate-y-0.5 text-sm md:text-base"
          >
            <Sparkles className="w-4 h-4 text-emerald-950 group-hover:rotate-12 transition-transform" />
            <span>অনলাইনে আবেদন করুন</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onAdmit}
            className="flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] text-white font-semibold px-6 py-3 rounded-2xl border border-white/[0.15] shadow-sm hover:shadow-md transition-all duration-200 text-sm md:text-base backdrop-blur-md transform hover:-translate-y-0.5"
          >
            <span>এডমিট কার্ড ডাউনলোড</span>
          </button>

          <button
            onClick={onResult}
            className="flex items-center gap-2 bg-transparent hover:bg-white/[0.05] text-emerald-200 hover:text-white font-semibold px-5 py-3 rounded-2xl border border-emerald-500/25 hover:border-emerald-500/50 transition-all duration-200 text-sm md:text-base"
          >
            <span>ফলাফল অনুসন্ধান</span>
          </button>
        </div>

        {/* Bento Stat Cards - 4 Refined Cards */}
        <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {/* Card 1: Live Applicants */}
          <div className="p-3.5 bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300 rounded-2xl border border-white/[0.08] hover:border-emerald-500/40 backdrop-blur-md group">
            <div className="flex items-center justify-center gap-2 text-amber-300 font-extrabold text-base sm:text-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Users className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
              <span>{toBanglaNumber(settings.ApplicantCount || "১")} জন</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 flex items-center justify-center gap-1 font-medium">
              <span>আবেদনকারী</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-full border border-emerald-500/30 font-semibold">লাইভ</span>
            </div>
          </div>

          {/* Card 2: Application Deadline */}
          <div className="p-3.5 bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300 rounded-2xl border border-white/[0.08] hover:border-emerald-500/40 backdrop-blur-md group">
            <div className="flex items-center justify-center gap-2 text-white font-extrabold text-base sm:text-xl">
              <Clock className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>{settings.ApplicationDeadline || "৩১ আগস্ট"}</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 font-medium">আবেদনের শেষ সময়</div>
          </div>

          {/* Card 3: Exam Date */}
          <div className="p-3.5 bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300 rounded-2xl border border-white/[0.08] hover:border-emerald-500/40 backdrop-blur-md group">
            <div className="flex items-center justify-center gap-2 text-white font-extrabold text-base sm:text-xl">
              <Calendar className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
              <span>{settings.ExamDate || "১৫ নভেম্বর"}</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 font-medium">পরীক্ষার তারিখ</div>
          </div>

          {/* Card 4: 100% Transparency */}
          <div className="p-3.5 bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300 rounded-2xl border border-white/[0.08] hover:border-emerald-500/40 backdrop-blur-md group">
            <div className="flex items-center justify-center gap-2 text-amber-300 font-extrabold text-base sm:text-xl">
              <ShieldCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>১০০%</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 font-medium">স্বচ্ছ মূল্যায়ন</div>
          </div>
        </div>
      </div>
    </div>
  );
}
