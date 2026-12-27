"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSettings } from "@/context/SettingsContext";
import { formatImageUrl } from "@/lib/imageUtils";
import {
  Menu,
  X,
  Home,
  Info,
  BookOpen,
  UserPlus,
  CreditCard,
  Award,
  PhoneCall,
  Sparkles,
  Bell,
  ArrowRight,
  MessageSquareQuote,
} from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

function parseHeaderFontSize(val?: string, type: "site_name" | "tagline" = "site_name"): string | undefined {
  if (!val) return undefined;
  const clean = val.trim().toLowerCase();
  if (!clean) return undefined;

  if (clean.includes("খুব বড়") || clean.includes("extra large") || clean.includes("xl")) {
    return type === "site_name" ? "1.875rem" : "1.125rem";
  }
  if (clean.includes("বড়") || clean.includes("large")) {
    return type === "site_name" ? "1.625rem" : "0.95rem";
  }
  if (clean.includes("মাঝারি") || clean.includes("medium") || clean.includes("normal")) {
    return type === "site_name" ? "1.375rem" : "0.825rem";
  }
  if (clean.includes("ছোট") || clean.includes("small")) {
    return type === "site_name" ? "1.125rem" : "0.7rem";
  }

  const pxMatch = clean.match(/(\d+(\.\d+)?)\s*(px|rem|em|pt|%)?/);
  if (pxMatch) {
    const num = pxMatch[1];
    const unit = pxMatch[3] || "px";
    return `${num}${unit}`;
  }
  return undefined;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { settings } = useSettings();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const siteNameFontSize = parseHeaderFontSize(settings.SiteNameSize, "site_name");
  const siteTaglineFontSize = parseHeaderFontSize(settings.SiteTaglineSize, "tagline");
  const logoUrl =
    settings.SiteLogo ||
    "https://lh3.googleusercontent.com/d/1X63_1K1cW5eXG9j2yA5D4o0N9X8-7lGv";

  const navItems = [
    { id: "home", label: "মূলপাতা", icon: Home },
    { id: "register", label: "আবেদন ফর্ম", icon: UserPlus },
    { id: "admit", label: "এডমিট কার্ড", icon: CreditCard },
    { id: "result", label: "ফলাফল", icon: Award },
    { id: "rules", label: "নিয়মাবলী ও সিলেবাস", icon: BookOpen },
    { id: "notice", label: "নোটিশ বোর্ড", icon: Bell },
    { id: "messages", label: "গুণীজনের বাণী", icon: MessageSquareQuote },
    { id: "about", label: "আমাদের সম্পর্কে", icon: Info },
    { id: "contact", label: "যোগাযোগ", icon: PhoneCall },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-all duration-300">
      {/* Brand & Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-3.5 cursor-pointer group"
        >
          {logoUrl ? (
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl overflow-hidden bg-gradient-to-tr from-slate-50 to-emerald-50 border border-slate-200/80 p-1 shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all duration-300 flex items-center justify-center shrink-0">
              <img
                src={formatImageUrl(logoUrl)}
                alt={settings.SiteName || "Logo"}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-emerald-800 to-teal-900 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-md group-hover:scale-105 transition-all border border-emerald-600/40 shrink-0">
              {settings.SiteShortName || "SWF"}
            </div>
          )}
          <div>
            <h1
              style={siteNameFontSize ? { fontSize: siteNameFontSize } : undefined}
              className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-emerald-800 transition-colors"
            >
              {settings.SiteName}
            </h1>
            <p
              style={siteTaglineFontSize ? { fontSize: siteTaglineFontSize } : undefined}
              className="text-[11px] sm:text-xs text-emerald-700 font-semibold tracking-wide flex items-center gap-1.5 mt-0.5"
            >
              <span>{settings.SiteTagline || settings.SiteSubtitle || "শিক্ষা সেবা ও মূল্যায়ন কর্মসূচি"}</span>
            </p>
          </div>
        </div>

        {/* Right Desktop CTA Button */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={() => handleNavClick("register")}
            className="group relative inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 transition-all duration-200 transform hover:-translate-y-0.5 text-xs sm:text-sm"
          >
            <Sparkles className="w-4 h-4 text-emerald-950 animate-pulse" />
            <span>অনলাইনে আবেদন</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-xl focus:outline-none transition-colors border border-slate-200/80"
          aria-label="মেনু খুলুন"
        >
          {mobileMenuOpen ? <X className="w-6 h-6 text-emerald-700" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop Navigation Pill Bar */}
      <nav className="hidden lg:block border-t border-slate-100 bg-slate-50/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-1 overflow-x-auto">
          <div className="flex items-center gap-1.5 w-full justify-between">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id !== "home" && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 font-bold"
                      : "text-slate-600 hover:text-emerald-800 hover:bg-white/80 hover:shadow-sm"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-amber-300" : "text-emerald-600/70"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Navigation Menu rendered via Portal to escape header backdrop-blur & sticky z-40 */}
      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/65 z-[9999] lg:hidden backdrop-blur-sm transition-opacity"
            role="dialog"
            aria-modal="true"
            aria-label="মোবাইল নেভিগেশন মেনু"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed top-0 right-0 w-4/5 max-w-sm h-[100dvh] bg-white shadow-2xl z-[10000] flex flex-col justify-between overflow-y-auto"
            >
              <div>
                {/* Drawer Header */}
                <div className="p-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-emerald-950 overflow-hidden bg-white border border-emerald-400 shrink-0">
                      {logoUrl ? (
                        <img src={formatImageUrl(logoUrl)} alt="Logo" className="w-full h-full object-contain p-0.5" />
                      ) : (
                        "SWF"
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white line-clamp-1">{settings.SiteName}</h4>
                      <span className="text-[10px] text-amber-300">মেনু ও নেভিগেশন</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="মেনু বন্ধ করুন"
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Nav Links */}
                <div className="p-3 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.id !== "home" && activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          isActive
                            ? "bg-emerald-800 text-white shadow-sm font-bold"
                            : "text-slate-700 hover:bg-slate-50 hover:text-emerald-800"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? "text-amber-300" : "text-emerald-600"}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Footer CTA */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
                <button
                  type="button"
                  onClick={() => handleNavClick("register")}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-3 rounded-xl shadow-md text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>অনলাইনে আবেদন করুন</span>
                </button>
                <p className="text-center text-[11px] text-slate-400">
                  হেল্পলাইন: {settings.Hotline || "০১৮২২৮৬২৯৩৯"}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
