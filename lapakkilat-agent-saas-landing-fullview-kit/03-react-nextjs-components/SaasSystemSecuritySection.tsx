import type { SaasLandingContent } from "./landing-saas.types";

interface SaasSystemSecuritySectionProps {
  data: SaasLandingContent["systemSecurity"];
}

export function SaasSystemSecuritySection({ data }: SaasSystemSecuritySectionProps) {
  return (
    <section id="sistem-keamanan" className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20">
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

        {/* 4-Step Horizontal Architecture Flow */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.flowSteps.map((step, index) => (
            <div
              key={step.title}
              className={`lk-card flex flex-col justify-between p-4 ${
                index === data.flowSteps.length - 1 ? "border-[#CCFF00]/60" : ""
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8B929A]">
                <span>0{index + 1}</span>
                {index < data.flowSteps.length - 1 ? (
                  <span className="text-[#CCFF00]" aria-hidden="true">
                    -&gt;
                  </span>
                ) : (
                  <span className="text-[#CCFF00]">HITL</span>
                )}
              </div>
              <h3 className="mt-3 text-base font-bold text-[#F5F4EE]">{step.title}</h3>
              <p className="mt-1 font-mono text-[11px] text-[#8B929A]">{step.detail}</p>
            </div>
          ))}
        </div>

        {/* 2-Column Tool Boundary Matrix */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="lk-card p-6">
            <h3 className="text-sm font-bold text-[#F5F4EE]">{data.autonomousTitle}</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {data.autonomousItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-[#C2C7CE]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lk-card p-6">
            <h3 className="text-sm font-bold text-[#F5F4EE]">{data.hitlTitle}</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {data.hitlItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-[#C2C7CE]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-[#F59E0B]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4-Column SLA Bar */}
        <div className="mt-6 grid grid-cols-1 divide-y divide-[#24282E] rounded-[4px] border border-[#24282E] border-l-2 border-l-[#CCFF00] bg-[#121519] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {data.slaMetrics.map((metric) => (
            <div key={metric.label} className="p-4">
              <p className="text-xs text-[#8B929A]">{metric.label}</p>
              <p className="mt-1 font-mono text-sm font-bold text-[#F5F4EE]">{metric.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
