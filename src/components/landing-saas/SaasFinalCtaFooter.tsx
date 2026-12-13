import Link from "next/link";
import { LapakKilatBrandLockup } from "./LapakKilatBrandLockup";
import type { SaasLandingContent } from "./landing-saas.types";

interface SaasFinalCtaFooterProps {
  closingCta: SaasLandingContent["closingCta"];
  footer: SaasLandingContent["footer"];
}

export function SaasFinalCtaFooter({ closingCta, footer }: SaasFinalCtaFooterProps) {
  return (
    <div className="bg-[#0C0E10]">
      {/* Final Closing CTA Card */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="lk-card border-t-2 border-t-[#CCFF00] bg-[#0F1816] px-6 py-8 text-center sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:text-left">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00]">
                [ {closingCta.eyebrow} ]
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.025em] text-[#F5F4EE] sm:text-4xl lg:mx-0">
                {closingCta.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#8B929A] lg:mx-0">
                {closingCta.subtitle}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:mt-0 lg:shrink-0 lg:justify-end">
              <Link
                href={closingCta.primaryCta.href}
                className="lk-focus inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#CCFF00] px-5 py-2.5 text-sm font-bold text-[#0C0E10] transition-colors hover:bg-[#B8E600]"
              >
                <span>{closingCta.primaryCta.label}</span>
                <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link
                href={closingCta.secondaryCta.href}
                className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border border-[#24282E] bg-[#0C0E10] px-5 py-2.5 text-sm font-semibold text-[#F5F4EE] transition-colors hover:border-[#343A43]"
              >
                {closingCta.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural 4-Column Footer */}
      <footer className="border-t border-[#24282E] pt-8 pb-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <LapakKilatBrandLockup size={26} />
              <p className="mt-4 text-xs font-medium text-[#C2C7CE]">{footer.copyright}</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#8B929A]">
                {footer.tagline}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 md:col-span-7">
              {footer.columns.map((col) => (
                <div key={col.title}>
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#F5F4EE]">
                    {col.title}
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {col.links?.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="lk-focus inline-flex min-h-[44px] items-center font-mono text-xs text-[#8B929A] transition-colors hover:text-[#CCFF00] sm:min-h-[24px]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                    {col.items?.map((item) => (
                      <li key={item} className="text-xs text-[#8B929A]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-[#24282E] pt-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#68707A]">
            {footer.bottomRail}
          </div>
        </div>
      </footer>
    </div>
  );
}
