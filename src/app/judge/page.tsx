import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panduan Juri",
  description:
    "Peta 3 menit untuk juri Tech League 2026: lima langkah uji, pemetaan rubrik ke bukti, batas tool agent, dan batasan jujur.",
  alternates: { canonical: "/judge" },
};

type Step = {
  n: string;
  action: string;
  expect: string;
  href?: string;
  linkLabel?: string;
  path?: string;
  note?: string;
};

const steps: Step[] = [
  {
    n: "01",
    action: "Buka demo 3 pane",
    expect: "Tawar paralel Pembeli A vs B terlihat, HITL menunggu di Pane C.",
    href: "/demo/split",
    linkLabel: "Buka /demo/split",
  },
  {
    n: "02",
    action: "Jalankan skenario tawar Pembeli A vs B",
    expect: "Skor Time-Value berubah saat urgensi dan offer bergeser.",
    href: "/demo/split",
    linkLabel: "Jalankan skenario",
  },
  {
    n: "03",
    action: "Setujui deal di Pane C",
    expect: "Stok terkunci, bundel tersisa dirakit ulang otomatis.",
    href: "/demo/split",
    linkLabel: "Setujui di /demo/split",
  },
  {
    n: "04",
    action: "Cek storefront publik",
    expect: "Zero login, harga publik tanpa floor, bundel hemat tampil.",
    path: "/s/bazar-kemang",
    note: "Butuh app penuh (npm run dev).",
  },
  {
    n: "05",
    action: "Cek dashboard SaaS",
    expect: "KPI omzet, kartu HITL, dan tabel lelang terisi; token lapakkilat-demo.",
    path: "/seller/dashboard/bazar-kemang",
    note: "Butuh app penuh (npm run dev).",
  },
];

type EvidenceLink = { label: string; href: string };

type RubricRow = {
  criterion: string;
  weight: string;
  where: readonly EvidenceLink[];
  evidence: string;
};

const rubricRows: readonly RubricRow[] = [
  {
    criterion: "Agen AI + HITL",
    weight: "25%",
    where: [
      { label: "Mesin Tawar", href: "/#mesin-tawar" },
      { label: "Dashboard SaaS", href: "/seller/dashboard/bazar-kemang" },
    ],
    evidence: "Langkah 2 dan 3; Pane C approval, kartu HITL dashboard.",
  },
  {
    criterion: "Fungsionalitas",
    weight: "20%",
    where: [
      { label: "Cara Kerja", href: "/#cara-kerja" },
      { label: "Demo", href: "/demo/split" },
    ],
    evidence: "Langkah 1 sampai 5; tawar sampai deal terkunci, KPI naik.",
  },
  {
    criterion: "Problem-solution",
    weight: "20%",
    where: [{ label: "Segmen Pasar", href: "/#segmen-pasar" }],
    evidence: "Time-Value untuk EO bazar, UMKM cuci gudang, kolektor.",
  },
  {
    criterion: "Arsitektur",
    weight: "15%",
    where: [{ label: "Sistem & Keamanan", href: "/#sistem-keamanan" }],
    evidence: "Tabel tool di halaman ini; floor terisolasi, safe vs sensitive.",
  },
  {
    criterion: "UI/UX",
    weight: "10%",
    where: [
      { label: "Demo", href: "/demo/split" },
      { label: "Dashboard SaaS", href: "/seller/dashboard/bazar-kemang" },
    ],
    evidence: "Pane A/B/C, storefront mobile-first, dashboard SaaS.",
  },
  {
    criterion: "Dampak",
    weight: "10%",
    where: [{ label: "Dashboard SaaS", href: "/seller/dashboard/bazar-kemang" }],
    evidence: "KPI omzet, tabel lelang, bundel tersisa, storefront publik.",
  },
];

const safeTools = [
  {
    name: "decompose_scene_media()",
    role: "Foto meja jadi katalog studio terkalibrasi.",
    hitl: "Tidak",
  },
  {
    name: "evaluate_offer()",
    role: "Bandingkan offer dengan floor, hasilkan counter.",
    hitl: "Tidak",
  },
  {
    name: "rank_competing_offers()",
    role: "Urutkan pembeli dengan skor Time-Value.",
    hitl: "Tidak",
  },
  {
    name: "propose_counter_bundle()",
    role: "Rakit bundel dinamis dari stok tersisa.",
    hitl: "Tidak",
  },
  {
    name: "generate_channel_pitches()",
    role: "Draf pitch WA, IG, dan forum lokal.",
    hitl: "Tidak",
  },
] as const;

const sensitiveTools = [
  {
    name: "submit_deal_for_hitl()",
    role: "Kunci stok dan kirim deal ke penjual.",
    hitl: "Ya",
  },
  {
    name: "recalculate_remaining_bundles()",
    role: "Hitung ulang sisa bundel setelah deal.",
    hitl: "Ya",
  },
] as const;

const limits = [
  "Demo deterministik tanpa backend atau SSE live.",
  "Storefront dan dashboard penuh butuh npm run dev.",
  "QRIS dan COD disimulasikan, bukan gateway nyata.",
  "Tanpa training ML kustom; visi memakai model pihak ketiga.",
] as const;

function SectionHeading({
  id,
  index,
  title,
  aside,
}: {
  id: string;
  index: string;
  title: string;
  aside?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#24282E] pb-2">
      <h2
        id={id}
        className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5F4EE]"
      >
        <span className="mr-2 text-[#CCFF00]">{index}</span>
        {title}
      </h2>
      {aside ? (
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#767E87]">
          {aside}
        </span>
      ) : null}
    </div>
  );
}

function MobileCellLabel({ children }: { children: string }) {
  return (
    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#767E87] sm:hidden">
      {children}
    </span>
  );
}

export default function JudgeGuidePage() {
  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:bg-[#CCFF00] focus:px-4 focus:font-mono focus:text-[12px] focus:font-bold focus:text-[#0C0E10]"
      >
        Lewati ke konten utama
      </a>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[880px] px-4 py-8 sm:px-6 sm:py-12">
        <header className="border-b border-[#24282E] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.14em] text-[#CCFF00]">
              Tech League 2026 // Software Development
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#767E87]">
              Panduan Juri
            </p>
          </div>

          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#767E87]">
            Landing SaaS + Dashboard SaaS
          </p>

          <div className="mt-5 h-px w-10 bg-[#CCFF00]" aria-hidden="true" />

          <h1 className="mt-4 text-[32px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">
            Uji dalam <span className="text-[#CCFF00]">3 Menit</span>
          </h1>

          <p className="mt-3 max-w-[60ch] text-[14px] leading-relaxed text-[#A3AAB2] sm:text-[15px]">
            LapakKilat-Agent membuktikan satu foto bisa menjadi katalog, tawar paralel berjalan
            otonom, dan penjual tetap memegang kendali lewat HITL.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#767E87]">
            <span>5 Langkah</span>
            <span aria-hidden="true">/</span>
            <span>6 Kriteria</span>
            <span aria-hidden="true">/</span>
            <span>7 Tool</span>
            <span aria-hidden="true">/</span>
            <span>1 Alur</span>
          </div>
        </header>

        <section aria-labelledby="langkah-heading" className="mt-10">
          <SectionHeading id="langkah-heading" index="01" title="Lima Langkah" aside="3 Menit" />

          <ol className="mt-1">
            {steps.map((step) => (
              <li key={step.n} className="border-b border-[#24282E] py-4">
                <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-3">
                  <span className="pt-0.5 font-mono text-[11px] font-bold text-[#CCFF00]">
                    {step.n}
                  </span>

                  <div className="min-w-0">
                    <p className="text-[15px] font-bold leading-snug text-[#F5F4EE]">
                      {step.action}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#A3AAB2]">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#767E87]">
                        Hasil //{" "}
                      </span>
                      {step.expect}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      {step.href ? (
                        <a
                          href={step.href}
                          className="inline-flex min-h-[44px] items-center border border-[#24282E] px-3 font-mono text-[11px] font-bold text-[#F5F4EE] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
                        >
                          {step.linkLabel}
                        </a>
                      ) : null}

                      {step.path ? (
                        <code className="inline-flex min-h-[44px] max-w-full items-center break-all border border-[#24282E] bg-[#121519] px-3 font-mono text-[11px] text-[#F5F4EE]">
                          {step.path}
                        </code>
                      ) : null}

                      {step.note ? (
                        <span className="font-mono text-[10px] leading-relaxed text-[#767E87]">
                          {step.note}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="rubrik-heading" className="mt-10">
          <SectionHeading id="rubrik-heading" index="02" title="Rubrik ke Bukti" aside="6 Kriteria" />

          <table className="mt-4 w-full border-collapse text-left">
            <caption className="sr-only">
              Pemetaan enam kriteria penilaian ke bobot dan lokasi buktinya
            </caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-[#24282E]">
                <th
                  scope="col"
                  className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  Kriteria
                </th>
                <th
                  scope="col"
                  className="w-[72px] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  Bobot
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  Di Mana Melihat
                </th>
              </tr>
            </thead>
            <tbody className="block sm:table-row-group">
              {rubricRows.map((row) => (
                <tr
                  key={row.criterion}
                  className="mb-2 block border border-[#24282E] bg-[#121519] p-3 sm:mb-0 sm:table-row sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:p-0"
                >
                  <th
                    scope="row"
                    className="block px-0 py-1 text-[13px] font-bold leading-snug text-[#F5F4EE] sm:table-cell sm:px-3 sm:py-3"
                  >
                    <MobileCellLabel>Kriteria</MobileCellLabel>
                    <span className="mt-0.5 block sm:mt-0">{row.criterion}</span>
                  </th>
                  <td className="block px-0 py-1 sm:table-cell sm:px-3 sm:py-3">
                    <MobileCellLabel>Bobot</MobileCellLabel>
                    <span className="mt-0.5 block font-mono text-[12px] font-bold text-[#CCFF00] sm:mt-0">
                      {row.weight}
                    </span>
                  </td>
                  <td className="block px-0 py-1 text-[12px] leading-relaxed text-[#A3AAB2] sm:table-cell sm:px-3 sm:py-3 sm:text-[13px]">
                    <MobileCellLabel>Bukti</MobileCellLabel>
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 sm:mt-0">
                      {row.where.map((target) => (
                        <a
                          key={target.href}
                          href={target.href}
                          className="inline-flex min-h-[24px] items-center font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#CCFF00] underline underline-offset-2 transition-colors hover:text-[#F5F4EE]"
                        >
                          {target.label}
                        </a>
                      ))}
                    </span>
                    <span className="mt-0.5 block sm:mt-1">{row.evidence}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="tool-heading" className="mt-10">
          <SectionHeading id="tool-heading" index="03" title="Tool Agent" aside="5 Safe / 2 Sensitive" />

          <table className="mt-4 w-full border-collapse text-left">
            <caption className="sr-only">
              Tujuh tool agent: lima safe berjalan otomatis, dua sensitive wajib HITL
            </caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-[#24282E]">
                <th
                  scope="col"
                  className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  Tool
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  Fungsi
                </th>
                <th
                  scope="col"
                  className="w-[68px] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]"
                >
                  HITL?
                </th>
              </tr>
            </thead>
            <tbody className="block sm:table-row-group">
              <tr className="block sm:table-row">
                <th
                  scope="colgroup"
                  colSpan={3}
                  className="block border border-[#24282E] bg-[#121519] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#A3AAB2] sm:table-cell"
                >
                  Safe Tools // Otomatis
                </th>
              </tr>

              {safeTools.map((tool) => (
                <tr
                  key={tool.name}
                  className="mb-2 block border border-[#24282E] bg-[#121519] p-3 sm:mb-0 sm:table-row sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:p-0"
                >
                  <th
                    scope="row"
                    className="block px-0 py-1 sm:table-cell sm:px-3 sm:py-3"
                  >
                    <MobileCellLabel>Tool</MobileCellLabel>
                    <code className="mt-0.5 block break-all font-mono text-[11px] font-semibold text-[#F5F4EE] sm:mt-0">
                      {tool.name}
                    </code>
                  </th>
                  <td className="block px-0 py-1 text-[12px] leading-relaxed text-[#A3AAB2] sm:table-cell sm:px-3 sm:py-3 sm:text-[13px]">
                    <MobileCellLabel>Fungsi</MobileCellLabel>
                    <span className="mt-0.5 block sm:mt-0">{tool.role}</span>
                  </td>
                  <td className="block px-0 py-1 sm:table-cell sm:px-3 sm:py-3">
                    <MobileCellLabel>HITL?</MobileCellLabel>
                    <span className="mt-0.5 inline-flex min-h-[24px] items-center border border-[#24282E] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#A3AAB2] sm:mt-0">
                      {tool.hitl}
                    </span>
                  </td>
                </tr>
              ))}

              <tr className="mt-4 block sm:mt-0 sm:table-row">
                <th
                  scope="colgroup"
                  colSpan={3}
                  className="block border border-[#CCFF00] border-l-[3px] bg-[#121519] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#CCFF00] sm:table-cell"
                >
                  Sensitive Tools // Wajib HITL
                </th>
              </tr>

              {sensitiveTools.map((tool) => (
                <tr
                  key={tool.name}
                  className="mb-2 block border border-[#24282E] bg-[#121519] p-3 sm:mb-0 sm:table-row sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:p-0"
                >
                  <th
                    scope="row"
                    className="block px-0 py-1 sm:table-cell sm:px-3 sm:py-3"
                  >
                    <MobileCellLabel>Tool</MobileCellLabel>
                    <code className="mt-0.5 block break-all font-mono text-[11px] font-semibold text-[#F5F4EE] sm:mt-0">
                      {tool.name}
                    </code>
                  </th>
                  <td className="block px-0 py-1 text-[12px] leading-relaxed text-[#A3AAB2] sm:table-cell sm:px-3 sm:py-3 sm:text-[13px]">
                    <MobileCellLabel>Fungsi</MobileCellLabel>
                    <span className="mt-0.5 block sm:mt-0">{tool.role}</span>
                  </td>
                  <td className="block px-0 py-1 sm:table-cell sm:px-3 sm:py-3">
                    <MobileCellLabel>HITL?</MobileCellLabel>
                    <span className="mt-0.5 inline-flex min-h-[24px] items-center border border-[#CCFF00] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#CCFF00] sm:mt-0">
                      {tool.hitl}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#767E87]">
            Tool sensitive tidak pernah dieksekusi tanpa persetujuan penjual.
          </p>
        </section>

        <section aria-labelledby="batasan-heading" className="mt-10">
          <SectionHeading id="batasan-heading" index="04" title="Batasan Jujur" aside="4 Catatan" />

          <ul className="mt-4 grid gap-px border border-[#24282E] bg-[#24282E] sm:grid-cols-2">
            {limits.map((limit) => (
              <li
                key={limit}
                className="flex items-start gap-2.5 bg-[#121519] px-3 py-3 text-[12px] leading-relaxed text-[#A3AAB2] sm:text-[13px]"
              >
                <span
                  className="mt-[6px] h-1.5 w-1.5 shrink-0 bg-[#CCFF00]"
                  aria-hidden="true"
                />
                <span>{limit}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-10 border-t border-[#24282E] pb-4 pt-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#767E87]">
            Repositori // Bukti
          </p>

          <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
            <a
              href="https://github.com/0xshalah/lapakkilat-agent"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 border border-[#24282E] px-3 font-mono text-[11px] font-bold text-[#F5F4EE] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00] sm:w-auto"
            >
              <span className="break-all">GitHub // 0xshalah / lapakkilat-agent</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://0xshalah.github.io/lapakkilat-agent/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 border border-[#24282E] px-3 font-mono text-[11px] font-bold text-[#F5F4EE] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00] sm:w-auto"
            >
              <span className="break-all">Landing // 0xshalah.github.io</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <p className="mt-5 font-mono text-[10px] leading-relaxed text-[#767E87]">
            LapakKilat-Agent // Tech League 2026 // Software Development
          </p>
        </footer>
      </main>
    </div>
  );
}
