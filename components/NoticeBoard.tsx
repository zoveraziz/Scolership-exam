"use client";

import React, { useState, useEffect } from "react";
import { Search, Calendar, ChevronRight, Bell, Tag, FileText, X, Download, ExternalLink } from "lucide-react";
import { INITIAL_NOTICES } from "../lib/initialData";
import { NoticeItem } from "../lib/types";
import { useSettings } from "@/context/SettingsContext";

interface NoticeBoardProps {
  onViewSyllabus: () => void;
}

export default function NoticeBoard({ onViewSyllabus }: NoticeBoardProps) {
  const { settings } = useSettings();
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("সব");
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/notices?t=" + Date.now(), { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setNotices(json.data);
        }
      } catch (err) {
        console.warn("Could not fetch notices from API:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  const categories = ["সব", "রেজিস্ট্রেশন", "সিলেবাস", "পরীক্ষা", "সাধারণ"];

  const filteredNotices = notices.filter((notice) => {
    const matchesSearch =
      notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notice.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "সব" || notice.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/80 mb-2">
            <Bell className="w-3.5 h-3.5 text-amber-500" />
            <span>অফিসিয়াল ঘোষণা ও হালনাগাদ</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            সর্বশেষ নোটিশ বোর্ড
          </h3>
        </div>

        {/* Live Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="নোটিশ খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none shadow-sm transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              selectedCategory === cat
                ? "bg-emerald-800 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notices List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
        {filteredNotices.length > 0 ? (
          filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-all cursor-pointer group"
              onClick={() => setSelectedNotice(notice)}
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 font-semibold px-2.5 py-0.5 rounded-full">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    {notice.date}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full">
                    <Tag className="w-3 h-3 text-emerald-600" />
                    {notice.category}
                  </span>
                  {notice.isImportant && (
                    <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 font-bold px-2 py-0.5 rounded-full animate-pulse">
                      জরুরি
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-slate-900 group-hover:text-emerald-800 text-base md:text-lg transition-colors">
                  {notice.title}
                </h4>
                <p className="text-slate-500 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                  {notice.content}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-emerald-800 group-hover:text-white font-bold text-xs bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200 group-hover:bg-emerald-800 group-hover:border-emerald-800 transition-all"
                >
                  <span>বিস্তারিত</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-10 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-700 text-sm">কোনো নোটিশ খুঁজে পাওয়া যায়নি</p>
            <p className="text-xs text-slate-400 mt-1">ভিন্ন শব্দ দিয়ে পুনরায় সার্চ করুন বা ফিল্টার পরিবর্তন করুন।</p>
          </div>
        )}
      </div>

      {/* Rules Banner Under Notices */}
      <div className="mt-8 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg border border-emerald-900/50">
        <div className="space-y-1.5 text-center sm:text-left">
          <h4 className="text-lg sm:text-xl font-black text-white">
            {settings.SiteName} এর নিয়মাবলী ও শ্রেণীভিত্তিক পূর্ণাঙ্গ সিলেবাস
          </h4>
          <p className="text-xs sm:text-sm text-emerald-200/80 leading-relaxed font-normal">
            পরীক্ষার্থীদের করণীয়, পরীক্ষা কেন্দ্রের নিয়ম ও ১০০ নম্বরের বিষয়ভিত্তিক মানবন্টন দেখুন।
          </p>
        </div>
        <button
          onClick={onViewSyllabus}
          className="shrink-0 flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-md transition-all text-xs sm:text-sm"
        >
          <span>সিলেবাস দেখুন</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedNotice(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-3 py-1 rounded-full">
                {selectedNotice.date}
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-800 font-semibold px-3 py-1 rounded-full border border-emerald-100">
                {selectedNotice.category}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              {selectedNotice.title}
            </h3>
            <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line border-t border-slate-100 pt-3">
              {selectedNotice.content}
            </div>

            {selectedNotice.fileUrl && (
              <div className="pt-2">
                <a
                  href={selectedNotice.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>অফিসিয়াল নোটিশ ফাইল / পিডিএফ দেখুন</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedNotice(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
