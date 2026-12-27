import { NextResponse } from "next/server";
import { INITIAL_SYLLABUS, DEFAULT_RULES } from "@/lib/initialData";
import { SyllabusItem } from "@/lib/types";
import { getSheetData } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";

export async function GET() {
  // 1. Try Direct Google Sheets API via Service Account
  try {
    const rulesRows = await getSheetData("Rules");
    const syllabusRows = await getSheetData("Syllabus");

    let dynamicRules: string[] = [];
    if (rulesRows && rulesRows.length > 1) {
      for (let i = 1; i < rulesRows.length; i++) {
        const r = rulesRows[i];
        if (r && r[1]) {
          dynamicRules.push(String(r[1]).trim());
        } else if (r && r[0] && isNaN(Number(r[0]))) {
          dynamicRules.push(String(r[0]).trim());
        }
      }
    }

    let dynamicSyllabus: SyllabusItem[] = [];
    if (syllabusRows && syllabusRows.length > 1) {
      const toEnglishNum = (val: any) =>
        String(val || "")
          .replace(/[০-৯]/g, (d) => {
            const map: Record<string, string> = {
              "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
              "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
            };
            return map[d] || d;
          })
          .trim();

      const headerRow = (syllabusRows[0] || []).map((h: any) => String(h || "").trim().toLowerCase());
      const isSubjectPerRowHeader =
        headerRow.some((h) => h.includes("বিষয়") || h.includes("বিষয়") || h.includes("subject")) &&
        headerRow.some((h) => h.includes("নম্বর") || h.includes("marks") || h.includes("টপিক") || h.includes("topic"));

      // Detect if same class repeats across rows (one row per subject format: Class | Subject | Topics | Marks | Duration)
      const seenClasses = new Set<string>();
      let hasRepeatedClass = false;
      for (let i = 1; i < syllabusRows.length; i++) {
        const cls = String(syllabusRows[i]?.[0] || "").trim();
        if (!cls) continue;
        if (seenClasses.has(cls)) {
          hasRepeatedClass = true;
          break;
        }
        seenClasses.add(cls);
      }

      if (isSubjectPerRowHeader || hasRepeatedClass) {
        const groupedMap = new Map<string, SyllabusItem>();

        for (let i = 1; i < syllabusRows.length; i++) {
          const row = syllabusRows[i];
          if (!row || !row[0]) continue;

          const studentClass = String(row[0]).trim();
          const subjectName = String(row[1] || "").trim();
          const topics = String(row[2] || "").trim();
          const marksNum = Number(toEnglishNum(row[3]).replace(/[^0-9]/g, "")) || 0;
          const duration = String(row[4] || "").trim();

          if (!groupedMap.has(studentClass)) {
            groupedMap.set(studentClass, {
              id: `syl-${groupedMap.size + 1}`,
              studentClass,
              totalMarks: 0,
              examDuration: duration || "২ ঘণ্টা",
              subjects: [],
            });
          }

          const entry = groupedMap.get(studentClass)!;
          if (duration && (!entry.examDuration || entry.examDuration === "২ ঘণ্টা")) {
            entry.examDuration = duration;
          }

          if (subjectName) {
            entry.subjects.push({
              name: subjectName,
              topics: topics || "নির্ধারিত পাঠ্যসূচি",
              marks: marksNum || 25,
            });
            entry.totalMarks += marksNum || 25;
          }
        }

        dynamicSyllabus = Array.from(groupedMap.values()).map((item) => ({
          ...item,
          totalMarks: item.totalMarks || 100,
        }));
      } else {
        // Legacy wide format: Class | Bangla | English | Math | GK | TotalMarks | Duration
        for (let i = 1; i < syllabusRows.length; i++) {
          const row = syllabusRows[i];
          if (!row || !row[0]) continue;
          const studentClass = String(row[0]).trim();
          const bangla = String(row[1] || "").trim();
          const english = String(row[2] || "").trim();
          const math = String(row[3] || "").trim();
          const gkScience = String(row[4] || "").trim();
          const totalMarksNum = Number(toEnglishNum(row[5] || "100").replace(/[^0-9]/g, "")) || 100;
          const duration = String(row[6] || "২ ঘণ্টা ৩০ মিনিট").trim();

          dynamicSyllabus.push({
            id: `syl-${i}`,
            studentClass,
            totalMarks: totalMarksNum,
            examDuration: duration,
            subjects: [
              { name: "বাংলা", topics: bangla || "নির্বাচিত পাঠ ও ব্যাকরণ", marks: 25 },
              { name: "ইংরেজি", topics: english || "Grammar, Comprehension, Vocabulary", marks: 25 },
              { name: "গণিত", topics: math || "পাটিগণিত, জ্যামিতি ও সাধারণ অংক", marks: 30 },
              { name: "বিজ্ঞান ও সাধারণ জ্ঞান", topics: gkScience || "বিজ্ঞান, পরিবেশ ও সাম্প্রতিক সাধারণ জ্ঞান", marks: 20 },
            ],
          });
        }
      }
    }

    if (dynamicRules.length > 0 || dynamicSyllabus.length > 0) {
      return NextResponse.json({
        success: true,
        source: "google_sheets_service_account",
        rules: dynamicRules.length > 0 ? dynamicRules : DEFAULT_RULES,
        syllabus: dynamicSyllabus.length > 0 ? dynamicSyllabus : INITIAL_SYLLABUS,
      });
    }
  } catch (err) {
    console.warn("Direct Service Account rules/syllabus fetch error:", err);
  }

  // 2. Fallback to Google Apps Script URL
  const scriptUrl =
    process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || process.env.GOOGLE_SCRIPT_URL;

  if (scriptUrl && scriptUrl.startsWith("http")) {
    try {
      const response = await fetch(`${scriptUrl}?action=getRulesAndSyllabus`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const rules: string[] =
            Array.isArray(result.rules) && result.rules.length > 0
              ? result.rules
              : DEFAULT_RULES;

          const syllabus: SyllabusItem[] =
            Array.isArray(result.syllabus) && result.syllabus.length > 0
              ? result.syllabus
              : INITIAL_SYLLABUS;

          return NextResponse.json(
            {
              success: true,
              source: "google_apps_script",
              rules,
              syllabus,
            },
            {
              headers: {
                "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
                Pragma: "no-cache",
                Expires: "0",
              },
            }
          );
        }
      }
    } catch (err) {
      console.warn("Apps Script rules/syllabus fetch error:", err);
    }
  }

  // 3. Fallback to local default data
  return NextResponse.json(
    {
      success: true,
      source: "local_default",
      rules: DEFAULT_RULES,
      syllabus: INITIAL_SYLLABUS,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    }
  );
}
