"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { getBenefitType } from "@/lib/human-labels";
import { MatchedBenefit } from "@/lib/types";

interface ValueDonutProps {
  benefits: MatchedBenefit[];
}

export function ValueDonut({ benefits }: ValueDonutProps) {
  const [mode, setMode] = useState<"type" | "category">("type");

  const cashTotal = benefits
    .filter((b) => getBenefitType(b) === "cash")
    .reduce((s, b) => s + b.est_value_inr, 0);
  const coverTotal = benefits
    .filter((b) => getBenefitType(b) === "cover")
    .reduce((s, b) => s + b.est_value_inr, 0);

  const govtTotal = benefits
    .filter((b) => b.category === "govt")
    .reduce((s, b) => s + b.est_value_inr, 0);
  const privateTotal = benefits
    .filter((b) => b.category === "private")
    .reduce((s, b) => s + b.est_value_inr, 0);

  const pieData =
    mode === "type"
      ? [
          { name: "Cash & Subsidy", value: cashTotal, color: "#BEFF00" },
          { name: "Cover (Suraksha)", value: coverTotal, color: "#5046FF" },
        ].filter((d) => d.value > 0)
      : [
          { name: "Sarkari Haq", value: govtTotal, color: "#5046FF" },
          { name: "Private Perks", value: privateTotal, color: "#FF7AC6" },
        ].filter((d) => d.value > 0);

  const top5 = [...benefits]
    .sort((a, b) => b.est_value_inr - a.est_value_inr)
    .slice(0, 5);
  const maxVal = top5[0]?.est_value_inr || 1;

  if (benefits.length === 0) return null;

  return (
    <div className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl uppercase tracking-wide text-brand-navy">
          Value Breakdown
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode("type")}
            className={`rounded-full border-2 border-brand-navy px-3 py-0.5 text-[11px] font-extrabold ${
              mode === "type" ? "bg-brand-lime" : "bg-brand-offwhite"
            }`}
          >
            Cash vs Cover
          </button>
          <button
            type="button"
            onClick={() => setMode("category")}
            className={`rounded-full border-2 border-brand-navy px-3 py-0.5 text-[11px] font-extrabold ${
              mode === "category" ? "bg-brand-lime" : "bg-brand-offwhite"
            }`}
          >
            By Category
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-6 md:flex-row md:items-center">
        {/* Fixed 220px square donut + labels beside */}
        <div className="flex shrink-0 flex-col items-center sm:flex-row sm:items-center gap-4">
          <div className="h-[220px] w-[220px] shrink-0 flex items-center justify-center">
            <PieChart width={220} height={220}>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx={110}
                cy={110}
                innerRadius={52}
                outerRadius={88}
                stroke="#1A1550"
                strokeWidth={3}
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: unknown) =>
                  `₹${Number(v ?? 0).toLocaleString("en-IN")}`
                }
              />
            </PieChart>
          </div>

          <div className="space-y-2 text-xs font-extrabold">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-brand-navy"
                  style={{ backgroundColor: item.color }}
                />
                <div>
                  <div>{item.name}</div>
                  <div className="text-brand-indigo">
                    ₹{item.value.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 5 Horizontal Bars */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-navy/60">
            Top 5 by ₹ Value
          </div>
          {top5.map((b, i) => {
            const pct = Math.max(8, Math.round((b.est_value_inr / maxVal) * 100));
            const barColors = [
              "bg-brand-lime",
              "bg-brand-cyan",
              "bg-brand-pink",
              "bg-brand-orange",
              "bg-brand-indigo",
            ];
            return (
              <div key={b.id} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="truncate pr-2">{b.name}</span>
                  <span className="shrink-0 font-extrabold">
                    ₹{b.est_value_inr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-brand-navy bg-brand-offwhite">
                  <div
                    className={`h-full ${barColors[i % barColors.length]}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
