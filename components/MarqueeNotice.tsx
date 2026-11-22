"use client";

import React from "react";
import { Megaphone, ArrowRight, Sparkles } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface MarqueeNoticeProps {
  onViewRules: () => void;
}

export default function MarqueeNotice({ onViewRules }: MarqueeNoticeProps) {
  const { settings } = useSettings();

  const marqueeText =
    settings.MarqueeNotice ||
    `📢 ${settings.SiteName || "বৃত্তি পরীক্ষা"} এর অনলাইন রেজিস্ট্রেশন কার্যক্রম পুরোদমে চলছে। ৪র্থ থেকে ৮ম শ্রেণীর সকল শিক্ষার্থীকে দ্রুত ফর্ম পূরণের জন্য অনুরোধ করা হচ্ছে।`;

  return (
    <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-b border-emerald-100 text-xs sm:text-sm overflow-hidden py-2 px-4 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        {/* Pill Badge */}
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white text-[11px] sm:text-xs px-2.5 py-1 rounded-full font-bold shrink-0 shadow-sm">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400"></span>
          </span>
          <Megaphone className="w-3 h-3 text-amber-300" />
          <span>নোটিশ:</span>
        </div>

        {/* Marquee Content */}
        <div className="flex-1 overflow-hidden relative">
          <div
            className="animate-marquee whitespace-nowrap text-slate-800 font-medium cursor-pointer hover:text-emerald-900 transition-colors"
            onClick={onViewRules}
          >
            {marqueeText}
          </div>
        </div>

        {/* Read More Button */}
        <button
          onClick={onViewRules}
          className="shrink-0 hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-white bg-white hover:bg-emerald-800 border border-emerald-200 hover:border-emerald-800 px-3 py-1 rounded-full shadow-sm transition-all duration-200"
        >
          <span>নিয়মাবলী দেখুন</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
