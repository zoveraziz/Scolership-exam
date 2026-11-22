"use client";

import React, { useState, useEffect } from "react";
import { Quote, ChevronLeft, ChevronRight, ArrowRight, X, User } from "lucide-react";
import { INITIAL_MESSAGES } from "../lib/initialData";
import { DignitaryMessage } from "../lib/types";
import { formatImageUrl } from "../lib/imageUtils";

interface MessagesSliderProps {
  onViewAll: () => void;
}

export default function MessagesSlider({ onViewAll }: MessagesSliderProps) {
  const [messages, setMessages] = useState<DignitaryMessage[]>(INITIAL_MESSAGES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMessage, setSelectedMessage] = useState<DignitaryMessage | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch("/api/messages?t=" + Date.now(), { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setMessages(json.data);
        }
      } catch (err) {
        console.warn("Could not fetch messages for slider:", err);
      }
    };
    fetchMessages();
  }, []);

  useEffect(() => {
    if (isPaused || messages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, messages.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + messages.length) % messages.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % messages.length);
  };

  const currentMsg = messages[currentIndex];

  return (
    <section className="max-w-7xl mx-auto px-4 pb-16">
      <div className="flex justify-between items-end mb-8 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider font-display">অনুপ্রেরণা ও দিকনির্দেশনা</span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            প্রতিষ্ঠান প্রধান ও গুণীজনের বাণী
          </h3>
        </div>
        <button
          onClick={onViewAll}
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-amber-600 transition-colors group"
        >
          <span>সবগুলো বাণী</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div
        className="max-w-3xl mx-auto relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Main Slide Card */}
        {currentMsg && (
          <div
            onClick={() => setSelectedMessage(currentMsg)}
            className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300 cursor-pointer relative overflow-hidden group min-h-[280px] flex flex-col justify-between"
          >
            <Quote className="w-20 h-20 text-emerald-100/60 absolute -top-4 -left-4 rotate-180 pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed line-clamp-4 italic font-normal">
                "{currentMsg.text}"
              </p>
              <span className="inline-block text-xs text-emerald-800 font-bold group-hover:underline">
                সম্পূর্ণ বাণী পড়তে ক্লিক করুন...
              </span>
            </div>

            <div className="relative z-10 flex items-center gap-4 mt-6 pt-5 border-t border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-white shrink-0 overflow-hidden">
                {currentMsg.photo ? (
                  <img
                    src={formatImageUrl(currentMsg.photo)}
                    alt={currentMsg.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7" />
                )}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base sm:text-lg">
                  {currentMsg.name}
                </h4>
                <p className="text-xs sm:text-sm text-emerald-800 font-semibold">
                  {currentMsg.role}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Previous Button */}
        <button
          onClick={prevSlide}
          aria-label="আগের বাণী"
          className="absolute top-1/2 -left-4 sm:-left-6 -translate-y-1/2 w-10 sm:w-11 h-10 sm:h-11 bg-slate-900 hover:bg-emerald-800 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 border border-slate-700/50"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Next Button */}
        <button
          onClick={nextSlide}
          aria-label="পরের বাণী"
          className="absolute top-1/2 -right-4 sm:-right-6 -translate-y-1/2 w-10 sm:w-11 h-10 sm:h-11 bg-slate-900 hover:bg-emerald-800 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 border border-slate-700/50"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Dots Navigation */}
        <div className="flex justify-center items-center gap-2 mt-6">
          {messages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`rounded-full transition-all duration-300 ${
                idx === currentIndex
                  ? "w-7 h-2 bg-emerald-800"
                  : "w-2 h-2 bg-slate-300 hover:bg-slate-400"
              }`}
              aria-label={`স্লাইড ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Message Modal */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedMessage(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center space-y-2 pt-2">
              <div className="w-20 h-20 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-2xl shadow-md border-4 border-slate-50 overflow-hidden">
                {selectedMessage.photo ? (
                  <img
                    src={formatImageUrl(selectedMessage.photo)}
                    alt={selectedMessage.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10" />
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                {selectedMessage.name}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-800 font-semibold">
                {selectedMessage.role}
              </p>
            </div>

            <div className="border-t border-b border-slate-100 py-4 my-2 text-slate-700 text-sm sm:text-base leading-relaxed italic text-center">
              "{selectedMessage.text}"
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={() => setSelectedMessage(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl transition"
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
