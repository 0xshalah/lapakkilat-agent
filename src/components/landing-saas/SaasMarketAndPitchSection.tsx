"use client";

import { useState } from "react";
import Link from "next/link";
import type { SaasLandingContent } from "./landing-saas.types";

interface SaasMarketAndPitchSectionProps {
  data: SaasLandingContent["marketAndPitch"];
}

export function SaasMarketAndPitchSection({ data }: SaasMarketAndPitchSectionProps) {
  const [activeChannelId, setActiveChannelId] = useState<string>(
    data.autoPitch.channels[0]?.id ?? "wa_group"
  );
  const [copied, setCopied] = useState<boolean>(false);

  const channel =
    data.autoPitch.channels.find((c) => c.id === activeChannelId) ??
    data.autoPitch.channels[0];

  async function handleCopy() {
    if (!channel) return;
    try {
      await navigator.clipboard.writeText(channel.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <section id="segmen-pasar" className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00]">
              {data.eyebrow}
            </p>
            <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-[-0.025em] text-[#F5F4EE] sm:text-4xl">
              {data.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#8B929A] md:text-right">
            {data.subtitle}
          </p>
        </div>

        {/* 3 Equal Persona Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.personas.map((persona) => (
            <article key={persona.number} className="lk-card p-5">
              <p className="font-mono text-xs font-semibold text-[#CCFF00]">
                {persona.number} //
              </p>
              <h3 className="mt-3 text-base font-bold text-[#F5F4EE]">{persona.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#8B929A]">
                {persona.description}
              </p>
            </article>
          ))}
        </div>

        {/* Split Dual-Polarity Auto-Pitch Card */}
        <div className="lk-card mt-6 grid grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Dark Left Composer */}
          <div className="p-6 lg:col-span-7">
            <h3 className="text-lg font-bold text-[#F5F4EE]">{data.autoPitch.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#8B929A]">
              {data.autoPitch.subtitle}
            </p>

            <div className="mt-4 flex gap-5 border-b border-[#24282E]">
              {data.autoPitch.channels.map((item) => {
                const active = item.id === channel?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveChannelId(item.id);
                      setCopied(false);
                    }}
                    className={`lk-focus inline-flex min-h-[44px] items-center pb-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-b-2 border-[#CCFF00] text-[#F5F4EE]"
                        : "text-[#8B929A] hover:text-[#F5F4EE]"
                    }`}
                    aria-pressed={active}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {channel && (
              <>
                <pre className="mt-4 whitespace-pre-wrap rounded-[4px] border border-[#24282E] bg-[#0C0E10] p-4 font-mono text-xs leading-relaxed text-[#E2E6EC]">
                  {channel.message}
                </pre>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] bg-[#CCFF00] px-4 py-2 text-xs font-bold text-[#0C0E10] transition-colors hover:bg-[#B8E600]"
                  >
                    {copied ? "Tersalin ke Clipboard" : "Salin Teks Promosi"}
                  </button>
                  <Link
                    href="/s/demo-bazar-kemang?bundle=bnd_02&src=wa_group"
                    className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border border-[#24282E] px-4 py-2 text-xs font-semibold text-[#F5F4EE] hover:border-[#343A43]"
                  >
                    Uji Deep Link -&gt;
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Light Archival Chalk Right Storefront Preview */}
          <div className="flex items-center justify-center border-t border-[#24282E] bg-[#E6E8E1] p-6 lg:col-span-5 lg:border-l lg:border-t-0">
            {channel && (
              <div className="w-full max-w-sm rounded-[4px] border border-[#DCD9CE] bg-white p-5 text-[#0C0E10] shadow-sm">
                <p className="text-xs font-bold text-[#0C0E10]">Pratinjau sapaan pembeli</p>
                <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#087A42]">
                  [ {channel.previewBadge} ]
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#2C333B]">
                  {channel.previewMessage}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/s/demo-bazar-kemang?bundle=bnd_02&src=wa_group"
                    className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] bg-[#087A42] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#066335]"
                  >
                    {channel.primaryAction}
                  </Link>
                  <Link
                    href="/s/demo-bazar-kemang"
                    className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border border-[#DCD9CE] bg-[#F5F4EE] px-3 py-1.5 text-[11px] font-semibold text-[#0C0E10] hover:border-[#8B929A]"
                  >
                    {channel.secondaryAction}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
