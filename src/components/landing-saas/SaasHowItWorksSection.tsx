import type { SaasLandingContent } from "./landing-saas.types";

interface SaasHowItWorksSectionProps {
  data: SaasLandingContent["howItWorks"];
}

export function SaasHowItWorksSection({ data }: SaasHowItWorksSectionProps) {
  return (
    <section id="cara-kerja" className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20">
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

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.steps.map((step) => (
            <article key={step.number} className="lk-card flex flex-col justify-between p-5">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                  {step.number} // {step.code}
                </p>
                <h3 className="mt-3 text-base font-bold text-[#F5F4EE]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8B929A]">{step.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-[4px] border border-[#CCFF00]/35 bg-[#121519] px-4 py-3 text-xs sm:text-sm">
          <span className="font-mono font-bold text-[#CCFF00]">{data.closedLoopBanner.label}</span>
          <span className="text-[#C2C7CE]">{data.closedLoopBanner.text}</span>
        </div>
      </div>
    </section>
  );
}
