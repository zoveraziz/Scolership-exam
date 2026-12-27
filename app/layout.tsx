import type { Metadata } from "next";
import "./globals.css";
import { SettingsProvider } from "@/context/SettingsContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://students-welfare-foundation-six.vercel.app"),
  title: "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা",
  description:
    "৪র্থ থেকে ৮ম শ্রেণীর শিক্ষার্থীদের মেধা বৃত্তি পরীক্ষা। অনলাইন রেজিস্ট্রেশন, তাৎক্ষণিক আবেদন স্লিপ, এডমিট কার্ড ডাউনলোড ও ফলাফল অনুসন্ধান।",
  keywords: [
    "বৃত্তি পরীক্ষা",
    "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন",
    "মেধা বৃত্তি পরীক্ষা",
    "অনলাইন রেজিস্ট্রেশন",
  ],
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: "https://students-welfare-foundation-six.vercel.app/",
    siteName: "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা",
    title: "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা ২০২৭ | অনলাইন রেজিস্ট্রেশন চলছে",
    description:
      "৪র্থ থেকে ৮ম শ্রেণীর শিক্ষার্থীদের মেধা যাচাই ও বৃত্তি পরীক্ষা। ঘরে বসেই ২ মিনিটে অনলাইনে আবেদন, এডমিট কার্ড ডাউনলোড ও ফলাফল দেখুন।",
    images: [
      {
        url: "/og-scholarship.png",
        width: 1200,
        height: 630,
        alt: "Merit Scholarship Exam 2027 - The Students Welfare Foundation (SWF)",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "দি স্টুডেন্টস ওয়েলফেয়ার ফাউন্ডেশন বৃত্তি পরীক্ষা ২০২৭",
    description:
      "৪র্থ থেকে ৮ম শ্রেণীর মেধা বৃত্তি পরীক্ষা। অনলাইন রেজিস্ট্রেশন, সিলেবাস, এডমিট কার্ড ও ফলাফল পোর্টাল।",
    images: ["/og-scholarship.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body className="min-h-screen flex flex-col antialiased selection:bg-emerald-600 selection:text-white">
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}
