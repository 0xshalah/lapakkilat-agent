import type { Metadata } from "next";

import { ThreePaneJudgeHarness } from "@/components/app/demo/ThreePaneJudgeHarness";

export const metadata: Metadata = {
  title: "Demo 3-Pane Juri",
  description:
    "Harness demo deterministik untuk antrean tawar paralel, guardrail injection, dan HITL penjual.",
  alternates: { canonical: "/demo/split" },
};

export default function DemoSplitPage() {
  return (
    <div data-polarity="hybrid" className="bg-[#0C0E10]">
      <h1 className="sr-only">Demo 3-Pane Juri LapakKilat-Agent</h1>
      <ThreePaneJudgeHarness />
    </div>
  );
}
