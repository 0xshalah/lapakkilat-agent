"use client";

import React from "react";
import type { RankedAuctionRow } from "./dashboardEngine";
import { formatIdr } from "./dashboardEngine";

interface AuctionQueueTableProps {
  rows: RankedAuctionRow[];
  urgentDeadline: boolean;
  onToggleUrgent: () => void;
}

export function AuctionQueueTable({
  rows,
  urgentDeadline,
  onToggleUrgent,
}: AuctionQueueTableProps) {
  return (
    <section
      aria-label="Antrean Lelang Multi-Pembeli"
      className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
          Antrean Lelang Multi-Pembeli (SIMULASI)
        </h2>
        <button
          type="button"
          onClick={onToggleUrgent}
          className="lk-saas-focus inline-flex min-h-[44px] items-center border border-[#24282E] hover:border-[#CCFF00] bg-[#0C0E10] px-2.5 py-1 font-mono text-[11px] text-[#8B929A] hover:text-[#CCFF00] rounded-[2px] lk-tabular"
        >
          Bobot: {urgentDeadline ? "Urgent <=24j (COD 40%)" : "Normal >24j (Harga 70%)"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#24282E] text-xs font-medium text-[#8B929A]">
              <th className="py-2.5 pr-4 font-medium">Rank</th>
              <th className="py-2.5 pr-4 font-medium">Pembeli</th>
              <th className="py-2.5 pr-4 font-medium">Penawaran</th>
              <th className="py-2.5 pr-4 font-medium">Jadwal</th>
              <th className="py-2.5 pr-4 font-medium">Skor Time-Value</th>
              <th className="py-2.5 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#24282E] lk-tabular">
            {rows.map((row) => {
              const isLeader = row.rank === 1;
              return (
                <tr
                  key={row.id}
                  className={
                    isLeader
                      ? "bg-[#181C22] border-l-[3px] border-l-[#CCFF00]"
                      : "hover:bg-[#161A20]"
                  }
                >
                  <td className="py-4 pl-3 pr-4 font-mono text-xs text-[#8B929A]">
                    #{row.rank}
                  </td>
                  <td className="py-4 pr-4 font-medium text-[#F5F4EE] whitespace-nowrap">
                    {row.buyerName}
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-[#F5F4EE] whitespace-nowrap">
                    {formatIdr(row.offerIdr)}
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-[#8B929A] whitespace-nowrap">
                    {row.scheduleLabel}
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3 min-w-[130px]">
                      <span className="w-9 font-mono text-xs font-semibold text-[#F5F4EE]">
                        {row.activeScore.toFixed(1)}
                      </span>
                      <div className="h-1.5 flex-1 bg-[#24282E]">
                        <div
                          className={isLeader ? "h-full bg-[#CCFF00]" : "h-full bg-[#8B929A]"}
                          style={{ width: `${Math.min(100, row.activeScore)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[11px] font-medium rounded-[2px] lk-tabular ${
                        row.computedStatus === "Prioritas"
                          ? "border-[#CCFF00]/60 bg-[#151D0E] text-[#CCFF00]"
                          : row.computedStatus === "Outbid"
                          ? "border-[#E5484D]/60 bg-[#1E1214] text-[#E5484D]"
                          : "border-[#24282E] bg-[#0C0E10] text-[#8B929A]"
                      }`}
                    >
                      {row.computedStatus}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
