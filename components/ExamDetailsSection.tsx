"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  FileText,
  Download,
  ExternalLink,
  BookOpen,
  ClipboardCheck,
  HelpCircle,
  X,
  CheckCircle2,
  Navigation,
  Sparkles,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import {
  parseBengaliOrStandardDate,
  buildGoogleCalendarUrl,
} from "./ExamCountdownTimer";

interface ExamDetailsSectionProps {
  onViewRules: () => void;
}

interface VenueItem {
  code: string;
  name: string;
  area: string;
  mapUrl?: string;
}

export default function ExamDetailsSection({ onViewRules }: ExamDetailsSectionProps) {
  const { settings } = useSettings();
  const [venuesOpen, setVenuesOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!venuesOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVenuesOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onEsc);
    };
  }, [venuesOpen]);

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

  // Parse optional comma/newline separated venues from Google Sheet Settings.ExamVenues
  // Format supported: "101|আম্বরখানা গার্লস স্কুল এন্ড কলেজ|আম্বরখানা, সিলেট" OR simple names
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

    // Default clean structured prototype venues anchored by primaryCenter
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

  const pdfResources = [
    {
      title: "বিষয়ভিত্তিক মানবন্টন",
      subtitle: "Marks Distribution",
      desc: "কোন বিষয়ে কত নম্বর এবং প্রশ্নের কাঠামো বিস্তারিত জানুন",
      url: settings.MarksDistributionPdf || "",
      icon: ClipboardCheck,
      accent: "emerald",
    },
    {
      title: "নমুনা প্রশ্নপত্র",
      subtitle: "Model / Demo Questions",
      desc: "বিগত বছরের ও মডেল প্রশ্নপত্র দেখে প্রস্তুতি যাচাই করুন",
      url: settings.DemoQuestionsPdf || "",
      icon: HelpCircle,
      accent: "amber",
    },
    {
      title: "সম্পূর্ণ পাঠ্যসূচি (সিলেবাস)",
      subtitle: "Full Class Syllabus",
      desc: "৪র্থ থেকে ৮ম শ্রেণীর পূর্ণাঙ্গ অধ্যায়ভিত্তিক সিলেবাস",
      url: settings.SyllabusPdf || "",
      icon: BookOpen,
      accent: "teal",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-8">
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
          ক্যালেন্ডারে তারিখটি সংরক্ষণ করুন এবং পরীক্ষার কেন্দ্র ও প্রশ্নের কাঠামো আগে থেকেই জেনে নিন
        </p>
      </div>

      {/* 4 Luxury Info Cards with Colored Top Borders */}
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
            {/* Visual Ratio Bar */}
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
                বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান/বিজ্ঞান
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onViewRules}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>বিস্তারিত নিয়মাবলী ও সিলেবাস →</span>
          </button>
        </div>
      </div>

      {/* 3 PDF / Resource Download Cards */}
      <div className="bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-700" />
              <span>প্রস্তুতি সহায়িকা ও পিডিএফ ডাউনলোড</span>
            </h3>
            <p className="text-xs text-slate-500">
              পরীক্ষার আগে মানবন্টন, সিলেবাস ও নমুনা প্রশ্নপত্র দেখে প্রস্তুতি নিন
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full self-start sm:self-auto">
            বিনামূল্যে সংগ্রহযোগ্য
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {pdfResources.map((res) => {
            const Icon = res.icon;
            const hasExternalPdf = Boolean(res.url && res.url.startsWith("http"));
            const accentStyles =
              res.accent === "emerald"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 group-hover:bg-emerald-700 group-hover:text-white"
                : res.accent === "amber"
                ? "bg-amber-50 text-amber-700 border-amber-200 group-hover:bg-amber-500 group-hover:text-slate-950"
                : "bg-teal-50 text-teal-700 border-teal-200 group-hover:bg-teal-700 group-hover:text-white";

            const cardContent = (
              <div className="group h-full bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 p-4 flex items-start gap-3.5 shadow-xs hover:shadow-md transition-all">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${accentStyles}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {res.title}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                      {hasExternalPdf ? "PDF" : "দেখুন"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{res.desc}</p>
                </div>
              </div>
            );

            return hasExternalPdf ? (
              <a
                key={res.title}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {cardContent}
              </a>
            ) : (
              <button
                key={res.title}
                type="button"
                onClick={onViewRules}
                className="block w-full text-left cursor-pointer"
              >
                {cardContent}
              </button>
            );
          })}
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
              {/* Modal Header */}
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

              {/* Modal Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    পরীক্ষার দিন সকাল <strong>৯:৩০ মিনিটের মধ্যে</strong> (৩০ মিনিট পূর্বে) প্রিন্টকৃত প্রবেশপত্র ও কলমসহ নিজ নির্ধারিত কেন্দ্রে উপস্থিত থাকার জন্য অনুরোধ করা হলো।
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
    </section>
  );
}
