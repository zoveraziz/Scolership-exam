"use client";

import React, { useState } from "react";
import { HelpCircle, ChevronDown, Sparkles, MessageCircle, Phone } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface FAQItem {
  q: string;
  a: string;
}

export default function FAQSection() {
  const { settings } = useSettings();
  const fee = settings.RegistrationFee || "২০০";
  const bkash = settings.bKashNumber || "01721838990";
  const hotline = settings.Hotline || "০১৮২২৮৬২৯৩৯";

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const defaultFaqs: FAQItem[] = [
    {
      q: "বৃত্তি পরীক্ষায় কোন কোন শ্রেণীর শিক্ষার্থীরা অংশগ্রহণ করতে পারবে?",
      a: "প্রাথমিক ও মাধ্যমিক স্তরের ৪র্থ শ্রেণী, ৫ম শ্রেণী, ৬ষ্ঠ শ্রেণী, ৭ম শ্রেণী এবং ৮ম শ্রেণীর সকল সাধারণ স্কুল, কিন্ডারগার্টেন ও মাদ্রাসার নিয়মিত ছাত্র-ছাত্রীরা এই পরীক্ষায় অংশ নিতে পারবে।",
    },
    {
      q: `রেজিস্ট্রেশন ফি কত এবং কীভাবে পরিশোধ করতে হবে?`,
      a: `রেজিস্ট্রেশন ফি জনপ্রতি মাত্র ${fee} টাকা। বিকাশ নম্বর ${bkash}-এ Send Money অথবা Payment করে ট্রানজেকশন আইডি (TrxID) সংগ্রহ করে অনলাইন ফর্মে বসিয়ে দিতে হবে।`,
    },
    {
      q: "TrxID (ট্রানজেকশন আইডি) কী এবং এটি কোথায় পাওয়া যাবে?",
      a: "বিকাশে টাকা সফলভাবে পাঠানোর পর বিকাশ থেকে ফিরতি একটি এসএমএস (SMS) আসে। সেই এসএমএসে অথবা বিকাশ অ্যাপের কনফার্মেশন স্ক্রিনে ৮ থেকে ১০ অক্ষরের একটি ইউনিক কোড (যেমন: BL79XK8Q2P) থাকে। এটিই ট্রানজেকশন আইডি বা TrxID।",
    },
    {
      q: "অনলাইনে আবেদনের পর প্রমাণপত্র ও এডমিট কার্ড কীভাবে পাব?",
      a: "আবেদন সাবমিট করার সাথে সাথেই আপনি কম্পিউটার বা মোবাইলেই একক পেজের আন্তর্জাতিক স্ট্যান্ডার্ড A4 সাইজের অফিসিয়াল আবেদন কপি পিডিএফ ডাউনলোড করতে পারবেন। পরবর্তীতে পরীক্ষার পূর্বে রোল বা রেজিস্ট্রেশন আইডি দিয়ে ওয়েবসাইট থেকেই এডমিট কার্ড ডাউনলোড করা যাবে।",
    },
    {
      q: "পরীক্ষার প্রশ্নপদ্ধতি, সময় ও মানবন্টন কেমন হবে?",
      a: "পরীক্ষাটি ১০০ নম্বরের হবে। বিষয়ভিত্তিক মানবন্টন: বাংলা (২৫), ইংরেজি (২৫), গণিত (৩০), এবং সাধারণ জ্ঞান ও বিজ্ঞান (২০)। বহুনির্বাচনী (MCQ) ও সংক্ষিপ্ত প্রশ্ন থাকবে। মোট সময় থাকবে ২ ঘণ্টা থেকে ২ ঘণ্টা ৩০ মিনিট।",
    },
    {
      q: "আবেদনে কোনো ভুল তথ্য দিলে তা কীভাবে সংশোধন করব?",
      a: `আবেদনে কোনো ভুল হলে ঘাবড়ানোর কিছু নেই। আপনি সরাসরি আমাদের কেন্দ্রীয় হেল্পলাইন নম্বর ${hotline}-এ ফোন করে অথবা হোয়াটসঅ্যাপে বার্তা পাঠিয়ে আপনার রেজিস্ট্রেশন আইডি জানালেই আমাদের প্রতিনিধি তথ্য সংশোধন করে দেবেন।`,
    },
  ];

  // 1. Check for individual FAQ keys from Google Sheet (FAQ1_Q, FAQ1_A, FAQ2_Q, etc.)
  const dynamicFaqs: FAQItem[] = [];
  for (let i = 1; i <= 15; i++) {
    const qKey = `FAQ${i}_Q`;
    const aKey = `FAQ${i}_A`;
    if (settings[qKey] && settings[aKey]) {
      dynamicFaqs.push({
        q: String(settings[qKey]).trim(),
        a: String(settings[aKey]).trim(),
      });
    }
  }

  // 2. Check for multiline FAQ_List format (Q: ... \n A: ... or Question | Answer)
  if (dynamicFaqs.length === 0 && settings.FAQ_List) {
    const lines = String(settings.FAQ_List).split("\n").map((l) => l.trim()).filter(Boolean);
    lines.forEach((line) => {
      if (line.includes("|")) {
        const [q, a] = line.split("|");
        if (q && a) dynamicFaqs.push({ q: q.trim(), a: a.trim() });
      }
    });
  }

  const faqs = dynamicFaqs.length > 0 ? dynamicFaqs : defaultFaqs;

  const sectionBadge = settings.FAQ_Badge || settings.FAQBadge || "সাধারণ জিজ্ঞাসা ও উত্তর";
  const sectionTitle = settings.FAQ_Title || settings.FAQTitle || "সচরাচর জিজ্ঞাসিত প্রশ্নাবলী (FAQ)";
  const sectionSubtitle =
    settings.FAQ_Subtitle ||
    settings.FAQSubtitle ||
    "অভিভাবক ও শিক্ষার্থীদের বহুল জিজ্ঞাসিত প্রশ্নের উত্তর এক নজরে জেনে নিন";

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/80">
          <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
          <span>{sectionBadge}</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {sectionTitle}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 font-normal">
          {sectionSubtitle}
        </p>
      </div>

      {/* Collapsible Master Bar so Homepage Stays Clean & Compact */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full bg-white hover:bg-emerald-50/40 rounded-3xl border border-slate-200 hover:border-emerald-300 shadow-sm p-5 sm:p-6 flex items-center justify-between gap-4 transition-all cursor-pointer text-left"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-black text-slate-900 text-sm sm:text-base">
              {isExpanded
                ? `সকল প্রশ্নোত্তর লুকান (${faqs.length}টি)`
                : `সকল ${faqs.length}টি প্রশ্ন ও উত্তর পড়ুন`}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              আবেদন পদ্ধতি, বিকাশ ফি, এডমিট কার্ড, সময় ও ফলাফল সংক্রান্ত সাধারণ উত্তর
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs shrink-0">
          <span>{isExpanded ? "বন্ধ করুন" : "খুলুন"}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180 text-emerald-700" : ""}`}
          />
        </span>
      </button>

      {/* Accordion List (Expanded on Demand) */}
      {isExpanded && (
        <div className="space-y-3 mt-4">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "border-emerald-500/50 shadow-md shadow-emerald-900/5"
                    : "border-slate-200/80 shadow-xs hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 hover:text-emerald-800 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-bold shrink-0 font-display">
                      {index + 1}
                    </span>
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform shrink-0 ${
                      isOpen ? "rotate-180 text-emerald-700" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 font-normal bg-slate-50/50">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Help box */}
      <div className="mt-8 p-5 rounded-3xl bg-slate-950 text-slate-300 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <span className="flex items-center gap-2.5 font-medium text-xs sm:text-sm">
          <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>আপনার কি অন্য কোনো প্রশ্ন আছে যা এখানে নেই?</span>
        </span>
        <a
          href={`tel:${hotline.replace(/\s+/g, "")}`}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-xs shrink-0"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>সরাসরি হেল্পলাইনে কল করুন</span>
        </a>
      </div>
    </section>
  );
}
