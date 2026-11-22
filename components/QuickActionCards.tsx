"use client";

import React from "react";
import { UserPlus, CreditCard, Award, BookOpen, ArrowRight } from "lucide-react";

interface QuickActionCardsProps {
  onRegister: () => void;
  onAdmit: () => void;
  onResult: () => void;
  onRules: () => void;
}

export default function QuickActionCards({
  onRegister,
  onAdmit,
  onResult,
  onRules,
}: QuickActionCardsProps) {
  const cards = [
    {
      title: "অনলাইন রেজিস্ট্রেশন",
      desc: "সহজ ৪টি ধাপে ঘরে বসেই বৃত্তি পরীক্ষার ফর্ম পূরণ করুন",
      actionText: "আবেদন ফর্ম খুলুন",
      icon: UserPlus,
      onClick: onRegister,
      accentBorder: "group-hover:border-emerald-500/50",
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-50 group-hover:bg-emerald-800 group-hover:text-white",
    },
    {
      title: "এডমিট কার্ড ডাউনলোড",
      desc: "রেজিস্ট্রেশন বা রোল নম্বর দিয়ে রঙিন প্রবেশপত্র সংগ্রহ করুন",
      actionText: "প্রবেশপত্র খুঁজুন",
      icon: CreditCard,
      onClick: onAdmit,
      accentBorder: "group-hover:border-amber-500/50",
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50 group-hover:bg-amber-500 group-hover:text-slate-950",
    },
    {
      title: "ফলাফল অনুসন্ধান",
      desc: "মেধা তালিকার ফলাফল, গ্রেড ও প্রাপ্ত নম্বরের বিবরণী দেখুন",
      actionText: "ফলাফল দেখুন",
      icon: Award,
      onClick: onResult,
      accentBorder: "group-hover:border-teal-500/50",
      iconColor: "text-teal-700",
      iconBg: "bg-teal-50 group-hover:bg-teal-700 group-hover:text-white",
    },
    {
      title: "সিলেবাস ও মানবন্টন",
      desc: "৪র্থ থেকে ৮ম শ্রেণীর বিষয়ভিত্তিক বিস্তারিত সিলেবাস ও নিয়ম দেখুন",
      actionText: "সিলেবাস পড়ুন",
      icon: BookOpen,
      onClick: onRules,
      accentBorder: "group-hover:border-slate-500/50",
      iconColor: "text-slate-700",
      iconBg: "bg-slate-100 group-hover:bg-slate-800 group-hover:text-white",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 pb-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={card.onClick}
              className={`rounded-3xl bg-white p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 ${card.accentBorder} hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer flex flex-col justify-between`}
            >
              <div>
                {/* Icon Container */}
                <div className={`w-13 h-13 rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center transition-all duration-300 shadow-sm mb-5 group-hover:scale-105`}>
                  <Icon className="w-6 h-6" />
                </div>

                {/* Content */}
                <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {card.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2 font-normal">
                  {card.desc}
                </p>
              </div>

              {/* Bottom Interactive Link */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600 group-hover:text-emerald-800 transition-colors">
                <span>{card.actionText}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-800 group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
