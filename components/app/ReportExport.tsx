"use client";

import { jsPDF } from "jspdf";
import { FileDown } from "lucide-react";
import { MatchedBenefit, Profile } from "@/lib/types";

interface ReportExportProps {
  profile: Profile | null;
  matched: MatchedBenefit[];
  cashTotal: number;
  coverTotal: number;
  onToast: (msg: string, type?: "info" | "success" | "warning" | "error") => void;
}

export function ReportExport({
  profile,
  matched,
  cashTotal,
  coverTotal,
  onToast,
}: ReportExportProps) {
  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF();
      let y = 18;

      doc.setFontSize(18);
      doc.text("HaqDaar — Personal Benefits Report", 14, y);
      y += 9;

      doc.setFontSize(11);
      doc.text(
        `Cash & Subsidy: Rs ${cashTotal.toLocaleString("en-IN")} | Insurance & Cover: Rs ${coverTotal.toLocaleString("en-IN")}`,
        14,
        y
      );
      y += 7;

      if (profile?.city || profile?.occupation) {
        doc.text(
          `Profile: ${[profile.city, profile.occupation, profile.employer_type]
            .filter(Boolean)
            .join(" | ")}`,
          14,
          y
        );
        y += 8;
      }

      doc.setFontSize(12);
      doc.text(`Matched Benefits (${matched.length}):`, 14, y);
      y += 7;

      doc.setFontSize(10);
      for (const b of matched) {
        if (y > 265) {
          doc.addPage();
          y = 18;
        }
        doc.text(
          `${b.display_number}. ${b.name} — Rs ${b.est_value_inr.toLocaleString("en-IN")} (${b.type === "cover" ? "Cover" : "Cash"})`,
          14,
          y
        );
        y += 5;
        doc.text(`   Docs: ${b.documents.join(", ")}`, 14, y, {
          maxWidth: 180,
        });
        y += 6;
        if (b.claim_steps_hint[0]) {
          doc.text(`   Step 1: ${b.claim_steps_hint[0]}`, 14, y, {
            maxWidth: 180,
          });
          y += 6;
        }
      }

      y += 6;
      if (y > 275) {
        doc.addPage();
        y = 18;
      }
      doc.setFontSize(9);
      doc.text(
        "Disclaimer: Indicative eligibility hai. Official portal pe confirm karein.",
        14,
        y
      );

      doc.save("haqdaar-report.pdf");
      onToast("Haq report PDF downloaded!", "success");
    } catch {
      onToast("PDF export failed", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownloadPdf}
      className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-white px-3.5 py-1.5 text-xs font-extrabold text-brand-navy shadow-[2px_2px_0_#1A1550] hover:bg-brand-cyan"
    >
      <FileDown className="h-3.5 w-3.5" />
      Download my Haq report (PDF)
    </button>
  );
}
