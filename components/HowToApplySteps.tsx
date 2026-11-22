"use client";

import React from "react";
import { UserCheck, Smartphone, FileDown, Award, ArrowRight, Sparkles } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface HowToApplyStepsProps {
  onApplyClick: () => void;
}

export default function HowToApplySteps({ onApplyClick }: HowToApplyStepsProps) {
  const { settings } = useSettings();
  const fee = settings.RegistrationFee || "২০০";
  const bkash = settings.bKashNumber || "01721838990";

  const sectionBadge = settings.HowToApply_Badge || settings.HowToApplyBadge || "সহজ আবেদন প্রক্রিয়া";
  const sectionTitle = settings.HowToApply_Title || settings.HowToApplyTitle || "কীভাবে অনলাইনে আবেদন করবেন?";
  const sectionSubtitle =
    settings.HowToApply_Subtitle ||
    settings.HowToApplySubtitle ||
    "মাত্র ৪টি সহজ ধাপে ঘরে বসেই আপনার সন্তানের মেধা বৃত্তি পরীক্ষার রেজিস্ট্রেশন সম্পন্ন করুন";

  const steps = [
    {
      step: "০১",
      title: settings.HowToApply_Step1_Title || settings.Step1_Title || "তথ্য পূরণ করুন",
      desc:
        settings.HowToApply_Step1_Desc ||
        settings.Step1_Desc ||
        "শিক্ষার্থীর নাম, শ্রেণী, স্কুলের নাম ও অভিভাবকের সচল মোবাইল নম্বর দিয়ে ফর্ম পূরণ করুন।",
      icon: UserCheck,
      badge: settings.HowToApply_Step1_Badge || settings.Step1_Badge || "২ মিনিট সময়",
    },
    {
      step: "০২",
      title: settings.HowToApply_Step2_Title || settings.Step2_Title || `বিকাশে ফি (${fee} টাকা)`,
      desc:
        settings.HowToApply_Step2_Desc ||
        settings.Step2_Desc ||
        `বিকাশ নম্বর ${bkash}-এ ফি পাঠিয়ে TrxID অথবা পেমেন্ট স্লিপের ছবি যুক্ত করুন।`,
      icon: Smartphone,
      badge: settings.HowToApply_Step2_Badge || settings.Step2_Badge || "নিরাপদ পেমেন্ট",
    },
    {
      step: "০৩",
      title: settings.HowToApply_Step3_Title || settings.Step3_Title || "আবেদনপত্র ডাউনলোড",
      desc:
        settings.HowToApply_Step3_Desc ||
        settings.Step3_Desc ||
        "আবেদন সম্পন্ন হলেই সাথে সাথে অফিসিয়াল একক কপি A4 পিডিএফ ও আইডি সংরক্ষণ করুন।",
      icon: FileDown,
      badge: settings.HowToApply_Step3_Badge || settings.Step3_Badge || "তাৎক্ষণিক পিডিএফ",
    },
    {
      step: "০৪",
      title: settings.HowToApply_Step4_Title || settings.Step4_Title || "এডমিট কার্ড ও পরীক্ষা",
      desc:
        settings.HowToApply_Step4_Desc ||
        settings.Step4_Desc ||
        "পরীক্ষার পূর্বে অনলাইন থেকে প্রবেশপত্র ডাউনলোড করে নির্ধারিত কেন্দ্রে পরীক্ষায় অংশ নিন।",
      icon: Award,
      badge: settings.HowToApply_Step4_Badge || settings.Step4_Badge || "বৃত্তি ও পুরস্কার",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm transition-all">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/80">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{sectionBadge}</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {sectionTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 font-normal">
            {sectionSubtitle}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-slate-50/70 hover:bg-white rounded-3xl p-6 border border-slate-200/70 hover:border-emerald-500/40 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Step number badge & Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-white text-emerald-800 border border-slate-200/80 flex items-center justify-center shadow-sm group-hover:bg-emerald-800 group-hover:text-white transition-all duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-extrabold text-slate-400 bg-white border border-slate-200/80 px-3 py-1 rounded-full shadow-2xs font-display">
                      ধাপ {item.step}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="space-y-2 mb-4">
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                      {item.desc}
                    </p>
                  </div>
                </div>

                {/* Bottom Badge */}
                <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            💡 আবেদন সংক্রান্ত যেকোনো সহায়তার জন্য হেল্পলাইন:{" "}
            <strong className="text-emerald-800 font-bold">{settings.Hotline || "০১৮২২৮৬২৯৩৯"}</strong>
          </p>
          <button
            onClick={onApplyClick}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-800 to-teal-900 hover:from-emerald-700 hover:to-teal-800 text-white font-bold px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-xs sm:text-sm shrink-0"
          >
            <span>এখনই আবেদন করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
