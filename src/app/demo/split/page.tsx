import type { Metadata } from "next";

import { ThreePaneJudgeHarness } from "@/components/app/demo/ThreePaneJudgeHarness";

export const metadata: Metadata = {
  title: "Demo 3-Pane Juri",
  description:
    "Harness demo deterministik untuk antrean tawar paralel, guardrail injection, dan HITL penjual. Tanpa backend, tanpa live SSE.",
  alternates: { canonical: "/demo/split" },
};

export default function DemoSplitPage() {
  return (
    <div data-polarity="hybrid" className="bg-[#0C0E10]">
      <h1 className="sr-only">Demo 3-Pane Juri LapakKilat-Agent</h1>
      <div className="border-b border-[#24282E] bg-[#0C0E10] px-4 py-1.5 font-mono text-[11px] text-[#8B929A] lg:px-6">
        Catatan: demo deterministik tanpa backend, bukan live SSE.
      </div>
      <ThreePaneJudgeHarness />
    </div>
  );
}
