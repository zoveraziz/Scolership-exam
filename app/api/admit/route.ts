import { NextResponse } from "next/server";
import { getSheetData, getExactTabName } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";

function normalizePhone(raw: string): string {
  const bnMap: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  };
  let digits = String(raw || "")
    .replace(/[০-৯]/g, (d) => bnMap[d] || d)
    .replace(/[^\d]/g, "");
  if (digits.startsWith("880") && digits.length >= 13) {
    digits = digits.slice(2);
  }
  if (digits.length === 10 && digits.startsWith("1")) {
    digits = "0" + digits;
  }
  return digits;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = (searchParams.get("mode") || "id").trim().toLowerCase();
    const rawId = (searchParams.get("id") || searchParams.get("query") || "").trim();
    const rawPhone = (searchParams.get("phone") || (mode === "phone" ? rawId : "")).trim();
    const id = rawId.toUpperCase();
    const normalizedPhone = normalizePhone(rawPhone);

    const isPhoneSearch = mode === "phone" || Boolean(searchParams.get("phone"));

    if (isPhoneSearch && (!normalizedPhone || normalizedPhone.length < 10)) {
      return NextResponse.json(
        { success: false, message: "দয়া করে সঠিক ১১ ডিজিটের মোবাইল নম্বর প্রদান করুন।" },
        { status: 400 }
      );
    }

    if (!isPhoneSearch && !id) {
      return NextResponse.json(
        { success: false, message: "দয়া করে রেজিস্ট্রেশন বা রোল নম্বর প্রদান করুন।" },
        { status: 400 }
      );
    }

    // 1. Check Settings for Admit Card Download Permission
    let admitStatus = "স্বয়ংক্রিয়";
    let admitNotice = "";
    let defaultCenter = "আম্বরখানা গার্লস স্কুল এন্ড কলেজ কেন্দ্র";
    let defaultExamDate = "২৭ ফেব্রুয়ারি ২০২৭";
    let defaultExamTime = "সকাল ১০:০০ টা";

    try {
      const setTab = await getExactTabName("Settings");
      const setRows = await getSheetData(setTab);
      if (setRows) {
        setRows.forEach((r) => {
          if (r && r[0]) {
            const k = String(r[0]).trim();
            const v = r[1] !== undefined ? String(r[1]).trim() : "";
            if (k.toLowerCase().includes("admitcardstatus") || k === "AdmitCardStatus") {
              admitStatus = v;
            }
            if (k === "AdmitCardNotice") admitNotice = v;
            if (k === "ExamCenterDefault" && v) defaultCenter = v;
            if (k === "ExamDate" && v) defaultExamDate = v;
            if (k === "ExamTime" && v) defaultExamTime = v;
          }
        });
      }
    } catch (e) {
      console.warn("Could not load settings for admit validation:", e);
    }

    const isClosed = admitStatus.toLowerCase() === "বন্ধ" || admitStatus.toLowerCase() === "closed";
    if (isClosed && id !== "DEMO" && id !== "10524") {
      return NextResponse.json({
        success: false,
        status: "closed",
        message:
          admitNotice ||
          "বর্তমানে প্রবেশপত্র ডাউনলোড সাময়িকভাবে বন্ধ রাখা হয়েছে। কর্তৃপক্ষের পরবর্তী নির্দেশনার জন্য অপেক্ষা করুন।",
      });
    }

    // Helper to resolve controller for a given roll number
    let cachedControllers: any[][] | null = null;
    const resolveController = async (rollVal: string) => {
      let ctrlName = "পরীক্ষা নিয়ন্ত্রক";
      const ctrlDesignation = "কেন্দ্রীয় পরীক্ষা পরিচালনা পরিষদ";
      let ctrlPhone = "";
      let ctrlSignature = "";

      try {
        if (cachedControllers === null) {
          const ctrlTab = await getExactTabName("controlers");
          cachedControllers = (await getSheetData(ctrlTab)) || [];
        }
        if (cachedControllers && cachedControllers.length > 1) {
          const numericRoll = parseInt(rollVal.replace(/[^\d]/g, ""), 10);
          let matchedCtrl = null;

          for (let c = 1; c < cachedControllers.length; c++) {
            const crow = cachedControllers[c];
            const sRoll = parseInt(String(crow[0] || "").replace(/[^\d]/g, ""), 10);
            const eRoll = parseInt(String(crow[1] || "").replace(/[^\d]/g, ""), 10);

            if (!isNaN(numericRoll) && !isNaN(sRoll) && !isNaN(eRoll)) {
              if (numericRoll >= sRoll && numericRoll <= eRoll) {
                matchedCtrl = crow;
                break;
              }
            }
          }

          if (!matchedCtrl) {
            matchedCtrl = cachedControllers[1];
          }

          if (matchedCtrl) {
            ctrlName = matchedCtrl[2] || ctrlName;
            ctrlSignature = matchedCtrl[3] || "";
            ctrlPhone = matchedCtrl[4] || "";
          }
        }
      } catch (cErr) {
        console.warn("Controller lookup error:", cErr);
      }

      return { ctrlName, ctrlDesignation, ctrlPhone, ctrlSignature };
    };

    // 2. Direct lookup from Google Sheet 'Submissions'
    try {
      const subTab = await getExactTabName("Submissions");
      const rows = await getSheetData(subTab);

      if (rows && rows.length > 1) {
        const header = rows[0].map((h: any) => String(h || "").trim().toLowerCase());
        const regIdx = header.findIndex((h) => h.includes("রেজি") || h.includes("reg"));
        const rollIdx = header.findIndex((h) => h.includes("রোল") || h.includes("roll"));
        const nameIdx = header.findIndex((h) => h.includes("নাম") || h.includes("name"));
        const fatherIdx = header.findIndex((h) => h.includes("পিতা") || h.includes("father"));
        const motherIdx = header.findIndex((h) => h.includes("মাতা") || h.includes("mother"));
        const classIdx = header.findIndex((h) => h.includes("শ্রেণি") || h.includes("শ্রেণী") || h.includes("class"));
        const instIdx = header.findIndex((h) => h.includes("প্রতিষ্ঠান") || h.includes("institution"));
        const photoIdx = header.findIndex((h) => h.includes("ছবি") || h.includes("photo"));
        const centerIdx = header.findIndex((h) => h.includes("কেন্দ্র") || h.includes("center"));
        const examDateIdx = header.findIndex((h) => h.includes("পরীক্ষার তারিখ") || h.includes("examdate"));
        const statusIdx = header.findIndex((h) => h.includes("অবস্থা") || h.includes("status"));

        // Identify all phone-related columns (guardian phone, mobile, whatsapp, bkash)
        const phoneCols: number[] = [];
        header.forEach((h, idx) => {
          if (
            h.includes("অভিভাবক") ||
            h.includes("guardian") ||
            h.includes("মোবাইল") ||
            h.includes("phone") ||
            h.includes("whatsapp") ||
            h.includes("বিকাশ") ||
            h.includes("bkash")
          ) {
            // Exclude principal phone if clearly labeled principal/প্রধান
            if (!h.includes("প্রধান") && !h.includes("principal") && !h.includes("প্রিন্সিপাল")) {
              phoneCols.push(idx);
            }
          }
        });

        interface AdmitMatchRecord {
          status: "approved" | "pending" | "cancelled";
          regNo: string;
          rollNumber: string;
          name: string;
          studentClass: string;
          institution: string;
          message?: string;
          data?: {
            regNo: string;
            rollNumber: string;
            name: string;
            fatherName: any;
            motherName: any;
            studentClass: string;
            institution: string;
            photoUrl: any;
            examCenter: any;
            examDate: any;
            examTime: string;
            controllerName: string;
            controllerDesignation: string;
            controllerPhone: string;
            controllerSignature: string;
          };
        }

        const buildRecord = async (row: any[]): Promise<AdmitMatchRecord> => {
          const regVal = regIdx >= 0 ? String(row[regIdx] || "").trim().toUpperCase() : "";
          const rollVal = rollIdx >= 0 ? String(row[rollIdx] || "").trim().toUpperCase() : "";
          const rawStatus = statusIdx >= 0 ? String(row[statusIdx] || "").trim() : "পেন্ডিং";
          const lowerStatus = rawStatus.toLowerCase();
          const isApproved =
            lowerStatus === "approved" ||
            rawStatus === "অনুমোদিত" ||
            lowerStatus === "active";
          const isCancelled =
            lowerStatus === "cancelled" ||
            lowerStatus === "rejected" ||
            rawStatus === "বাতিল" ||
            rawStatus === "স্থগিত";

          const status: "approved" | "pending" | "cancelled" = isApproved
            ? "approved"
            : isCancelled
            ? "cancelled"
            : "pending";

          const baseSummary = {
            status,
            regNo: regVal,
            rollNumber: rollVal || "বরাদ্দ হয়নি",
            name: nameIdx >= 0 ? String(row[nameIdx] || "") : "",
            studentClass: classIdx >= 0 ? String(row[classIdx] || "") : "",
            institution: instIdx >= 0 ? String(row[instIdx] || "") : "",
          };

          if (status !== "approved") {
            return {
              ...baseSummary,
              message:
                status === "cancelled"
                  ? "পেমেন্ট জটিলতা বা তথ্যের অমিলের কারণে আবেদনটি স্থগিত বা বাতিল করা হয়েছে।"
                  : "আপনার আবেদনটি এখনো প্রক্রিয়াধীন (Pending) রয়েছে। কর্তৃপক্ষ আবেদন যাচাই ও অনুমোদন করার পর এডমিট কার্ড ডাউনলোড করতে পারবেন।",
            };
          }

          const ctrl = await resolveController(rollVal);
          return {
            ...baseSummary,
            data: {
              regNo: regVal || id,
              rollNumber: rollVal || "বরাদ্দ হয়নি",
              name: baseSummary.name,
              fatherName: fatherIdx >= 0 ? row[fatherIdx] || "" : "",
              motherName: motherIdx >= 0 ? row[motherIdx] || "" : "",
              studentClass: baseSummary.studentClass,
              institution: baseSummary.institution,
              photoUrl: photoIdx >= 0 ? row[photoIdx] || "" : "",
              examCenter: centerIdx >= 0 && row[centerIdx] ? row[centerIdx] : defaultCenter,
              examDate: examDateIdx >= 0 && row[examDateIdx] ? row[examDateIdx] : defaultExamDate,
              examTime: defaultExamTime,
              controllerName: ctrl.ctrlName,
              controllerDesignation: ctrl.ctrlDesignation,
              controllerPhone: ctrl.ctrlPhone,
              controllerSignature: ctrl.ctrlSignature,
            },
          };
        };

        if (isPhoneSearch) {
          const matches = [];
          for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const matched = phoneCols.some((colIdx) => {
              const cellPhone = normalizePhone(String(row[colIdx] || ""));
              return cellPhone && cellPhone === normalizedPhone;
            });
            if (matched) {
              matches.push(await buildRecord(row));
            }
          }

          if (matches.length > 0) {
            return NextResponse.json({
              success: true,
              found: true,
              searchMode: "phone",
              matches,
              // If single approved match, also provide top-level data for convenience
              data: matches.length === 1 && matches[0].status === "approved" ? matches[0].data : undefined,
            });
          }

          return NextResponse.json(
            {
              success: false,
              found: false,
              searchMode: "phone",
              message:
                "এই মোবাইল নম্বরের বিপরীতে কোনো নিবন্ধিত শিক্ষার্থী পাওয়া যায়নি। আবেদনে ব্যবহৃত অভিভাবকের নম্বর দিয়ে পুনরায় চেষ্টা করুন।",
            },
            { status: 404 }
          );
        }

        // Standard Registration ID or Roll lookup
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          const regVal = regIdx >= 0 ? String(row[regIdx] || "").trim().toUpperCase() : "";
          const rollVal = rollIdx >= 0 ? String(row[rollIdx] || "").trim().toUpperCase() : "";

          if (regVal === id || rollVal === id) {
            const record = await buildRecord(row);
            if (record.status !== "approved") {
              return NextResponse.json({
                success: true,
                found: true,
                status: record.status,
                message: record.message,
              });
            }
            return NextResponse.json({
              success: true,
              found: true,
              data: record.data,
            });
          }
        }
      }
    } catch (sheetErr) {
      console.warn("Direct sheet lookup failed, trying Apps Script:", sheetErr);
    }

    // 3. Fallback to Google Apps Script URL (for ID search)
    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || process.env.GOOGLE_SCRIPT_URL;
    if (!isPhoneSearch && scriptUrl && scriptUrl.startsWith("http")) {
      try {
        const response = await fetch(`${scriptUrl}?action=getAdmitCard&id=${encodeURIComponent(id)}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (data && (data.status === "pending" || data.status === "cancelled" || data.found)) {
          return NextResponse.json(data);
        }
      } catch (scriptErr) {
        console.warn("Google Apps Script admit lookup failed:", scriptErr);
      }
    }

    // 4. Demo Candidate Fallback
    if (!isPhoneSearch && (id === "DEMO" || id === "10524" || id === "SWF-2026-849201")) {
      return NextResponse.json({
        success: true,
        found: true,
        data: {
          regNo: "SWF-2026-849201",
          rollNumber: "১০৫২৪",
          name: "আব্দুর রহমান",
          fatherName: "মো: রফিকুল ইসলাম",
          motherName: "মোছা: সুফিয়া খাতুন",
          studentClass: "৫ম শ্রেণী",
          institution: "গভর্নমেন্ট ল্যাবরেটরী হাই স্কুল",
          examCenter: defaultCenter,
          examDate: defaultExamDate,
          examTime: defaultExamTime,
          controllerName: "আব্দুল্লাহ আল মায়াজ",
          controllerDesignation: "পরীক্ষা নিয়ন্ত্রক",
          controllerPhone: "০১৭২১৮৩৮৯৯০",
          controllerSignature: "https://drive.google.com/file/d/13u2vgaT3O7r5LqHTPYJy16j3EKdMvtQY/view?usp=sharing",
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        found: false,
        message: "প্রদত্ত রেজিস্ট্রেশন বা রোল নম্বরে কোনো তথ্য পাওয়া যায়নি। সঠিক নম্বর দিয়ে পুনরায় চেষ্টা করুন।",
      },
      { status: 404 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || "সার্ভার এরর" }, { status: 500 });
  }
}
