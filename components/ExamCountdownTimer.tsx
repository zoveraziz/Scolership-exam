"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Clock, Calendar, Sparkles, CalendarPlus, Hourglass } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const banglaDigits: { [key: string]: string } = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

function toBanglaNumber(num: number | string): string {
  return String(num)
    .padStart(2, "0")
    .replace(/[0-9]/g, (w) => banglaDigits[w] || w);
}

const banglaMonths: { [key: string]: number } = {
  জানুয়ারি: 0,
  জানুয়ারি: 0,
  ফেব্রুয়ারি: 1,
  ফেব্রুয়ারি: 1,
  মার্চ: 2,
  এপ্রিল: 3,
  মে: 4,
  জুন: 5,
  জুলাই: 6,
  আগস্ট: 7,
  সেপ্টেম্বর: 8,
  অক্টোবর: 9,
  নভেম্বর: 10,
  ডিসেম্বর: 11,
};

export function parseBengaliOrStandardDate(
  dateStr?: string,
  hour = 10,
  minute = 0,
  fallbackIso = "2027-02-27T10:00:00+06:00"
): Date {
  if (!dateStr) return new Date(fallbackIso);

  const englishNumerals = dateStr.replace(/[০-৯]/g, (d) => {
    const map: { [key: string]: string } = {
      "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
      "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
    };
    return map[d] || d;
  });

  for (const [bnMonth, monthIndex] of Object.entries(banglaMonths)) {
    if (dateStr.includes(bnMonth)) {
      const dayMatch = englishNumerals.match(/\b\d{1,2}\b/);
      const yearMatch = englishNumerals.match(/\b\d{4}\b/);
      const day = dayMatch ? parseInt(dayMatch[0], 10) : 15;
      const year = yearMatch ? parseInt(yearMatch[0], 10) : 2027;
      return new Date(year, monthIndex, day, hour, minute, 0);
    }
  }

  const parsed = new Date(englishNumerals);
  if (!isNaN(parsed.getTime())) {
    parsed.setHours(hour, minute, 0, 0);
    return parsed;
  }
  return new Date(fallbackIso);
}

export function buildGoogleCalendarUrl({
  title,
  details,
  location,
  startDate,
  durationMinutes = 90,
}: {
  title: string;
  details: string;
  location: string;
  startDate: Date;
  durationMinutes?: number;
}): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmtLocal = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(
      d.getMinutes()
    )}00`;

  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmtLocal(startDate)}/${fmtLocal(endDate)}`,
    details,
    location,
    ctz: "Asia/Dhaka",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

interface TimeState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isOver: boolean;
}

function calcTimeLeft(target: Date): TimeState {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isOver: false,
  };
}

function MiniDigitRow({
  time,
  accent,
}: {
  time: TimeState;
  accent: "amber" | "emerald";
}) {
  const units = [
    { label: "দিন", value: time.days, highlight: false },
    { label: "ঘণ্টা", value: time.hours, highlight: false },
    { label: "মিনিট", value: time.minutes, highlight: false },
    { label: "সেকেন্ড", value: time.seconds, highlight: true },
  ];

  return (
    <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5">
      {units.map((u, idx) => (
        <React.Fragment key={u.label}>
          <div className="flex flex-col items-center">
            <div
              className={`w-12 sm:w-14 h-12 sm:h-14 rounded-2xl flex items-center justify-center font-black text-lg sm:text-xl shadow-md font-display ${
                u.highlight
                  ? accent === "amber"
                    ? "bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-slate-950 border border-amber-300 shadow-amber-500/20"
                    : "bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white border border-emerald-500 shadow-emerald-700/20"
                  : "bg-slate-900 text-white border border-slate-700/60"
              }`}
            >
              {toBanglaNumber(u.value)}
            </div>
            <span
              className={`text-[10px] sm:text-[11px] font-bold mt-1.5 ${
                u.highlight
                  ? accent === "amber"
                    ? "text-amber-700"
                    : "text-emerald-700"
                  : "text-slate-500"
              }`}
            >
              {u.label}
            </span>
          </div>
          {idx < units.length - 1 && (
            <span className="text-lg font-bold text-slate-300 -mt-5">:</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function ExamCountdownTimer() {
  const { settings } = useSettings();
  const examDateDisplay = settings.ExamDate || "২৭ ফেব্রুয়ারি ২০২৭";
  const deadlineDisplay = settings.ApplicationDeadline || "১৭ ফেব্রুয়ারি ২০২৭";
  const examTimeDisplay = settings.ExamTime || "সকাল ১০:০০ টা";

  const examTarget = useMemo(
    () => parseBengaliOrStandardDate(examDateDisplay, 10, 0, "2027-02-27T10:00:00+06:00"),
    [examDateDisplay]
  );
  const deadlineTarget = useMemo(
    () => parseBengaliOrStandardDate(deadlineDisplay, 23, 59, "2027-02-17T23:59:00+06:00"),
    [deadlineDisplay]
  );

  const [examTimeLeft, setExamTimeLeft] = useState<TimeState>({
    days: 0, hours: 0, minutes: 0, seconds: 0, isOver: false,
  });
  const [deadlineTimeLeft, setDeadlineTimeLeft] = useState<TimeState>({
    days: 0, hours: 0, minutes: 0, seconds: 0, isOver: false,
  });

  useEffect(() => {
    const tick = () => {
      setExamTimeLeft(calcTimeLeft(examTarget));
      setDeadlineTimeLeft(calcTimeLeft(deadlineTarget));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [examTarget, deadlineTarget]);

  const calendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl({
        title: settings.SiteName || "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা",
        details: `মেধা বৃত্তি পরীক্ষা। পরীক্ষা শুরুর অন্তত ৩০ মিনিট আগে কেন্দ্রে উপস্থিত হওয়ার জন্য অনুরোধ করা হলো। হেল্পলাইন: ${
          settings.Hotline || "০১৮২২৮৬২৯৩৯"
        }`,
        location: settings.ExamCenterDefault || "নির্ধারিত পরীক্ষা কেন্দ্র",
        startDate: examTarget,
        durationMinutes: 90,
      }),
    [settings.SiteName, settings.Hotline, settings.ExamCenterDefault, examTarget]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 -mt-8 relative z-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Card 1: Registration Deadline Countdown */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-900/5 border border-amber-200/80 p-5 sm:p-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400" />
          <div className="text-center sm:text-left lg:text-center xl:text-left space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span>আবেদনের সময়সীমা</span>
              <Hourglass className="w-3 h-3 text-amber-600" />
            </div>

            <h3 className="text-base sm:text-lg font-black text-slate-900">
              রেজিস্ট্রেশন শেষ হতে বাকি
            </h3>

            <p className="text-xs text-slate-500 flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                শেষ তারিখ: <strong className="text-slate-800 font-bold">{deadlineDisplay}</strong> (রাত ১১:৫৯)
              </span>
            </p>
          </div>

          {deadlineTimeLeft.isOver ? (
            <div className="px-5 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 font-bold text-xs sm:text-sm text-center">
              ⏳ অনলাইন আবেদনের সময়সীমা শেষ হয়েছে
            </div>
          ) : (
            <MiniDigitRow time={deadlineTimeLeft} accent="amber" />
          )}
        </div>

        {/* Card 2: Exam Day Countdown + Google Calendar Link */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-900/5 border border-emerald-200/80 p-5 sm:p-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-700" />
          <div className="text-center sm:text-left lg:text-center xl:text-left space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>লাইভ পরীক্ষা কাউন্টডাউন</span>
              <Sparkles className="w-3 h-3 text-amber-500" />
            </div>

            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-1.5">
              <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>বৃত্তি পরীক্ষা শুরু হতে বাকি</span>
            </h3>

            <div className="flex flex-wrap items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-2 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <strong className="text-emerald-900 font-bold">{examDateDisplay}</strong> ({examTimeDisplay})
              </span>
              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full transition-colors"
              >
                <CalendarPlus className="w-3 h-3" />
                <span>ক্যালেন্ডারে সেভ করুন</span>
              </a>
            </div>
          </div>

          {examTimeLeft.isOver ? (
            <div className="px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-xs sm:text-sm text-center">
              🎉 পরীক্ষা কার্যক্রম সফলভাবে সম্পন্ন হয়েছে!
            </div>
          ) : (
            <MiniDigitRow time={examTimeLeft} accent="emerald" />
          )}
        </div>
      </div>
    </div>
  );
}
