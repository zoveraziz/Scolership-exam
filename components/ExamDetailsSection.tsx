"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  FileText,
  ExternalLink,
  BookOpen,
  X,
  CheckCircle2,
  Navigation,
  Sparkles,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { INITIAL_SYLLABUS } from "@/lib/initialData";
import { SyllabusItem } from "@/lib/types";
import {
  parseBengaliOrStandardDate,
  buildGoogleCalendarUrl,
} from "./ExamCountdownTimer";

interface ExamDetailsSectionProps {
  onViewRules: () => void;
  onApply: () => void;
}

interface VenueItem {
  code: string;
  name: string;
  area: string;
  mapUrl?: string;
}

function parseMarksNumber(raw: string | number): number {
  const bnToEn = String(raw || "0").replace(/[০-৯]/g, (d) => {
    const map: Record<string, string> = {
      "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
      "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
    };
    return map[d] || d;
  });
  const match = bnToEn.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export default function ExamDetailsSection({ onViewRules, onApply }: ExamDetailsSectionProps) {
  const { settings } = useSettings();
  const [venuesOpen, setVenuesOpen] = useState(false);
  const [syllabusList, setSyllabusList] = useState<SyllabusItem[]>(INITIAL_SYLLABUS);
  const [selectedClassItem, setSelectedClassItem] = useState<SyllabusItem | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const loadSyllabus = async () => {
      try {
        const res = await fetch("/api/rules-syllabus?t=" + Date.now(), { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.syllabus) && json.syllabus.length > 0) {
          setSyllabusList(json.syllabus);
        }
      } catch {
        // Keep INITIAL_SYLLABUS fallback
      }
    };
    loadSyllabus();
  }, []);

  useEffect(() => {
    if (!venuesOpen && !selectedClassItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVenuesOpen(false);
        setSelectedClassItem(null);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onEsc);
    };
  }, [venuesOpen, selectedClassItem]);

  const examDateDisplay = settings.ExamDate || "২৭ ফেব্রুয়ারি ২০২৭";
  const examTimeDisplay = settings.ExamTime || "সকাল ১০:০০ টা – ১১:৩০ টা";
  const primaryCenter = settings.ExamCenterDefault || "আম্বরখানা গার্লস স্কুল এন্ড কলেজ";
  const examTarget = useMemo(
    () => parseBengaliOrStandardDate(examDateDisplay, 10, 0, "2027-02-27T10:00:00+06:00"),
    [examDateDisplay]
  );

  const calendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl({
        title: settings.SiteName || "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা",
        details: `মেধা বৃত্তি পরীক্ষা। পরীক্ষা শুরুর অন্তত ৩০ মিনিট আগে কেন্দ্রে উপস্থিত হওয়ার জন্য অনুরোধ করা হলো। হেল্পলাইন: ${
          settings.Hotline || "০১৮২২৮৬২৯৩৯"
        }`,
        location: primaryCenter,
        startDate: examTarget,
        durationMinutes: 90,
      }),
    [settings.SiteName, settings.Hotline, primaryCenter, examTarget]
  );

  const venues: VenueItem[] = useMemo(() => {
    const raw = (settings.ExamVenues || "").trim();
    if (raw) {
      const lines = raw
        .split(/\r?\n|;/)
        .map((s: string) => s.trim())
        .filter(Boolean);
      if (lines.length > 0) {
        return lines.map((line: string, idx: number) => {
          const parts = line.split("|").map((p) => p.trim());
          if (parts.length >= 2) {
            return {
              code: parts[0],
              name: parts[1],
              area: parts[2] || "নির্ধারিত কেন্দ্র এলাকা",
              mapUrl: parts[3] || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts[1])}`,
            };
          }
          return {
            code: `কেন্দ্র ১০${idx + 1}`,
            name: line,
            area: "নির্ধারিত পরীক্ষা কেন্দ্র",
            mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(line)}`,
          };
        });
      }
    }

    return [
      {
        code: "কোড ১০১",
        name: primaryCenter,
        area: "প্রধান কেন্দ্র (কেন্দ্রীয় জোন)",
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(primaryCenter)}`,
      },
      {
        code: "কোড ১০২",
        name: "সরকারি পাইলট উচ্চ বিদ্যালয় কেন্দ্র",
        area: "উপ-কেন্দ্র ০১ (সদর এলাকা)",
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("সরকারি পাইলট উচ্চ বিদ্যালয়")}`,
      },
      {
        code: "কোড ১০৩",
        name: "আদর্শ মডেল স্কুল এন্ড কলেজ কেন্দ্র",
        area: "উপ-কেন্দ্র ০২ (পূর্ব জোন)",
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("আদর্শ মডেল স্কুল এন্ড কলেজ")}`,
      },
      {
        code: "কোড ১০৪",
        name: "কেন্দ্রীয় বালিকা উচ্চ বিদ্যালয় কেন্দ্র",
        area: "উপ-কেন্দ্র ০৩ (পশ্চিম জোন)",
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("কেন্দ্রীয় বালিকা উচ্চ বিদ্যালয়")}`,
      },
    ];
  }, [settings.ExamVenues, primaryCenter]);

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      {/* Section Heading */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>পরীক্ষার সময়সূচি ও কাঠামো</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          এক নজরে পরীক্ষার গুরুত্বপূর্ণ তথ্য
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          ক্যালেন্ডারে তারিখটি সংরক্ষণ করুন এবং পরীক্ষার কেন্দ্র ও শ্রেণীভিত্তিক মানবন্টন এক ক্লিকে জেনে নিন
        </p>
      </div>

      {/* 4 Clean At-a-Glance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Exam Date */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-emerald-600" />
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                পরীক্ষার তারিখ
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">{examDateDisplay}</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              সকল শ্রেণীর পরীক্ষা একই দিনে নির্ধারিত কেন্দ্রসমূহে অনুষ্ঠিত হবে।
            </p>
          </div>
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>গুগল ক্যালেন্ডারে যোগ করুন</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>

        {/* Card 2: Exam Time */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-amber-500" />
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                পরীক্ষার সময়
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">{examTimeDisplay}</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              পরীক্ষা শুরুর অন্তত <strong className="text-slate-700">৩০ মিনিট আগে</strong> প্রবেশপত্রসহ কেন্দ্রে উপস্থিত থাকতে হবে।
            </p>
          </div>
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>রিমাইন্ডার সেট করুন</span>
          </a>
        </div>

        {/* Card 3: Exam Venues */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-teal-600" />
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                পরীক্ষার কেন্দ্র ({venues.length}টি জোন)
              </span>
              <h3 className="text-base font-black text-slate-900 mt-0.5 line-clamp-2 leading-snug">
                {primaryCenter}
              </h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              প্রবেশপত্রে শিক্ষার্থীর নির্ধারিত কেন্দ্র ও আসন নম্বর উল্লেখ থাকবে।
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVenuesOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>সকল কেন্দ্র ও গুগল ম্যাপ দেখুন →</span>
          </button>
        </div>

        {/* Card 4: Exam Format */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-slate-800" />
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center border border-slate-200">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                প্রশ্নের কাঠামো
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">মোট ১০০ নম্বর</h3>
            </div>
            <div className="space-y-1.5 pt-0.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-emerald-700">বহুনির্বাচনী (MCQ)</span>
                <span className="text-amber-700">লিখিত ও সৃজনশীল</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                <div className="w-[70%] bg-emerald-600 h-full" />
                <div className="w-[30%] bg-amber-400 h-full" />
              </div>
              <p className="text-[11px] text-slate-500">
                বাংলা, ইংরেজি, গণিত ও বিজ্ঞান/সাধারণ জ্ঞান
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onViewRules}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>সম্পূর্ণ সিলেবাস ও পিডিএফ →</span>
          </button>
        </div>
      </div>

      {/* Compact Single-Line Class Syllabus Pill Bar (Replaces bulky 5-card grid) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3.5">
        <div className="flex items-center gap-2.5 text-center md:text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              শ্রেণীভিত্তিক মানবন্টন ও সিলেবাস প্রিভিউ
            </h3>
            <p className="text-[11px] text-slate-500">
              যেকোনো শ্রেণীতে ক্লিক করে দ্রুত নম্বর বিভাজন দেখুন
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {syllabusList.map((item) => (
            <button
              key={item.id || item.studentClass}
              type="button"
              onClick={() => setSelectedClassItem(item)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-700 text-slate-800 hover:text-white border border-slate-200 hover:border-emerald-700 font-bold text-xs transition-all cursor-pointer shadow-2xs"
            >
              {item.studentClass}
            </button>
          ))}
        </div>
      </div>

      {/* Venues Modal via Portal */}
      {mounted &&
        venuesOpen &&
        createPortal(
          <div
            onClick={() => setVenuesOpen(false)}
            className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="পরীক্ষার কেন্দ্রের তালিকা"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            >
              <div className="bg-gradient-to-r from-slate-950 via-[#032e24] to-emerald-950 text-white p-5 sm:p-6 flex items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>পরীক্ষা কেন্দ্র ও লোকেশন গাইড</span>
                  </span>
                  <h3 className="text-lg sm:text-xl font-black mt-1">
                    নির্ধারিত পরীক্ষার কেন্দ্রসমূহ
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setVenuesOpen(false)}
                  aria-label="বন্ধ করুন"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    পরীক্ষার দিন পরীক্ষা শুরুর অন্তত <strong>৩০ মিনিট পূর্বে</strong> প্রিন্টকৃত প্রবেশপত্র ও কলমসহ নিজ নির্ধারিত কেন্দ্রে উপস্থিত থাকার জন্য অনুরোধ করা হলো।
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {venues.map((v) => (
                    <div
                      key={v.code + v.name}
                      className="rounded-2xl border border-slate-200 hover:border-emerald-300 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 transition"
                    >
                      <div className="space-y-1">
                        <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {v.code}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 leading-snug">{v.name}</h4>
                        <p className="text-xs text-slate-500">{v.area}</p>
                      </div>
                      <a
                        href={v.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>গুগল ম্যাপে লোকেশন দেখুন</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Class Syllabus & Marks Modal via Portal */}
      {mounted &&
        selectedClassItem &&
        createPortal(
          <div
            onClick={() => setSelectedClassItem(null)}
            className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedClassItem.studentClass} সিলেবাস ও মানবন্টন`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full max-h-[88vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            >
              <div className="bg-gradient-to-r from-slate-950 via-[#032e24] to-emerald-950 text-white p-5 sm:p-6 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>শ্রেণীভিত্তিক মানবন্টন ও সিলেবাস</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black">{selectedClassItem.studentClass}</h3>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-bold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-emerald-100">
                      মোট পূর্ণমান: {selectedClassItem.totalMarks} নম্বর
                    </span>
                    <span className="text-xs font-bold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-amber-200">
                      সময়: {selectedClassItem.examDuration || "২ ঘণ্টা"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClassItem(null)}
                  aria-label="বন্ধ করুন"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto space-y-3.5">
                {selectedClassItem.subjects.map((sub, i) => {
                  const numMarks = parseMarksNumber(sub.marks);
                  const total = selectedClassItem.totalMarks || 100;
                  const pct = Math.min(100, Math.max(8, Math.round((numMarks / total) * 100)));
                  const barColors = [
                    "bg-emerald-600",
                    "bg-amber-500",
                    "bg-teal-600",
                    "bg-sky-600",
                    "bg-indigo-600",
                  ];
                  return (
                    <div
                      key={i}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          {sub.name}
                        </span>
                        <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          {sub.marks} নম্বর
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColors[i % barColors.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{sub.topics}</p>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClassItem(null);
                    onViewRules();
                  }}
                  className="text-xs font-bold text-slate-600 hover:text-emerald-800 underline underline-offset-4 cursor-pointer"
                >
                  সম্পূর্ণ সিলেবাস ও পিডিএফ দেখুন
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedClassItem(null);
                    onApply();
                  }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black px-5 py-2.5 rounded-xl shadow-md text-xs sm:text-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-950" />
                  <span>{selectedClassItem.studentClass}-তে আবেদন করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
