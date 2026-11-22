"use client";

import React from "react";
import { Phone, Mail, Clock, ShieldCheck } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function TopNoticeBar() {
  const { settings } = useSettings();

  return (
    <div className="bg-slate-950 text-slate-300 text-xs py-2 px-4 border-b border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
        {/* Left: Contact Info */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-medium text-emerald-400">অনলাইন পোর্টাল সক্রিয়</span>
          </div>

          <a
            href={`tel:${settings.Hotline || "০১৮২২৮৬২৯৩৯"}`}
            className="flex items-center gap-1.5 hover:text-amber-300 transition-colors group"
          >
            <Phone className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium tracking-wide">হেল্পলাইন: {settings.Hotline || "০১৮২২৮৬২৯৩৯"}</span>
          </a>

          <a
            href={`mailto:${settings.Email || "info@swf.org"}`}
            className="hidden md:flex items-center gap-1.5 hover:text-amber-300 transition-colors group"
          >
            <Mail className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
            <span className="font-medium">{settings.Email || "info@swf.org"}</span>
          </a>
        </div>

        {/* Right: Office Hours & Trust Badge */}
        <div className="flex items-center gap-4 text-slate-400 text-[11px]">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>অফিস: {settings.OfficeHours || "সকাল ৯:০০ - বিকাল ৫:০০ (শনিবার - বৃহস্পতিবার)"}</span>
          </div>
          <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-700" />
          <span className="hidden sm:flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>১০০% নিরাপদ প্ল্যাটফর্ম</span>
          </span>
        </div>
      </div>
    </div>
  );
}
