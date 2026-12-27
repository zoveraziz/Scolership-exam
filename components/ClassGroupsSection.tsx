"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  GraduationCap,
  Clock,
  BookOpen,
  X,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Award,
} from "lucide-react";
import { INITIAL_SYLLABUS } from "@/lib/initialData";
import { SyllabusItem } from "@/lib/types";

interface ClassGroupsSectionProps {
  onApply: () => void;
  onViewRules: () => void;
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

const GROUP_STYLES = [
  {
    badge: "ক-বিভাগ • প্রাথমিক",
    topBar: "bg-emerald-600",
    pillBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    barFill: "bg-emerald-600",
    hoverBorder: "hover:border-emerald-400",
  },
  {
    badge: "খ-বিভাগ • প্রাথমিক",
    topBar: "bg-amber-500",
    pillBg: "bg-amber-50 text-amber-800 border-amber-200",
    barFill: "bg-amber-500",
    hoverBorder: "hover:border-amber-400",
  },
  {
    badge: "গ-বিভাগ • মাধ্যমিক",
    topBar: "bg-teal-600",
    pillBg: "bg-teal-50 text-teal-800 border-teal-200",
    barFill: "bg-teal-600",
    hoverBorder: "hover:border-teal-400",
  },
  {
    badge: "ঘ-বিভাগ • মাধ্যমিক",
    topBar: "bg-sky-600",
    pillBg: "bg-sky-50 text-sky-800 border-sky-200",
    barFill: "bg-sky-600",
    hoverBorder: "hover:border-sky-400",
  },
  {
    badge: "ঙ-বিভাগ • জুনিয়র",
    topBar: "bg-indigo-600",
    pillBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    barFill: "bg-indigo-600",
    hoverBorder: "hover:border-indigo-400",
  },
];

export default function ClassGroupsSection({ onApply, onViewRules }: ClassGroupsSectionProps) {
  const [syllabusList, setSyllabusList] = useState<SyllabusItem[]>(INITIAL_SYLLABUS);
  const [selectedItem, setSelectedItem] = useState<SyllabusItem | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const load = async () => {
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
    load();
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onEsc);
    };
  }, [selectedItem]);

  const subjectPills = ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান ও সাধারণ জ্ঞান", "আইসিটি / দক্ষতা"];

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-7">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
          <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
          <span>শ্রেণীভিত্তিক প্রতিযোগিতা ও মানবন্টন</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          নিজ শ্রেণীর সাথে মেধার প্রতিযোগিতা
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
          যেকোনো শ্রেণীর কার্ডে ক্লিক করে সেই শ্রেণীর বিষয়ভিত্তিক নম্বর বণ্টন ও পাঠ্যসূচি তাৎক্ষণিক দেখে নিন
        </p>
      </div>

      {/* Interactive Class Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {syllabusList.map((item, idx) => {
          const style = GROUP_STYLES[idx % GROUP_STYLES.length];
          return (
            <button
              key={item.id || item.studentClass}
              type="button"
              onClick={() => setSelectedItem(item)}
              className={`group text-left bg-white rounded-2xl border border-slate-200 ${style.hoverBorder} shadow-sm hover:shadow-lg transition-all duration-200 p-5 flex flex-col justify-between relative overflow-hidden cursor-pointer hover:-translate-y-0.5`}
            >
              <div className={`absolute top-0 inset-x-0 h-1.5 ${style.topBar}`} />

              <div className="space-y-3">
                <span
                  className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${style.pillBg}`}
                >
                  {style.badge}
                </span>

                <div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-800 transition-colors">
                    {item.studentClass}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-semibold mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-500" />
                      {item.totalMarks} নম্বর
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-600" />
                      {item.examDuration || "১.৫ ঘণ্টা"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {item.subjects.slice(0, 4).map((s, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-900">
                <span>মানবন্টন দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Subject Pills Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <span className="text-xs font-bold text-slate-400 mr-1">মূল পরীক্ষিত বিষয়সমূহ:</span>
        {subjectPills.map((sub) => (
          <span
            key={sub}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-2xs"
          >
            {sub}
          </span>
        ))}
      </div>

      {/* Interactive Modal via Portal */}
      {mounted &&
        selectedItem &&
        createPortal(
          <div
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedItem.studentClass} সিলেবাস ও মানবন্টন`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full max-h-[88vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-slate-950 via-[#032e24] to-emerald-950 text-white p-5 sm:p-6 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>শ্রেণীভিত্তিক মানবন্টন ও সিলেবাস</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black">{selectedItem.studentClass}</h3>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-bold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-emerald-100">
                      মোট পূর্ণমান: {selectedItem.totalMarks} নম্বর
                    </span>
                    <span className="text-xs font-bold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-amber-200">
                      সময়: {selectedItem.examDuration || "১ ঘণ্টা ৩০ মিনিট"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="বন্ধ করুন"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body: Visual Ratio Bars + Topics */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                {selectedItem.subjects.map((sub, i) => {
                  const numMarks = parseMarksNumber(sub.marks);
                  const total = selectedItem.totalMarks || 100;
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
                          {sub.marks}
                        </span>
                      </div>

                      {/* Proportional Bar */}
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

              {/* Modal Footer CTA */}
              <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedItem(null);
                    onViewRules();
                  }}
                  className="text-xs font-bold text-slate-600 hover:text-emerald-800 underline underline-offset-4 cursor-pointer"
                >
                  সকল নিয়মাবলী দেখুন
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedItem(null);
                    onApply();
                  }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black px-5 py-2.5 rounded-xl shadow-md text-xs sm:text-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-950" />
                  <span>{selectedItem.studentClass}-তে আবেদন করুন</span>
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
