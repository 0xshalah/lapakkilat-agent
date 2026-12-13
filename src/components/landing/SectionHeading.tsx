/**
 * Shared section masthead for the landing page.
 * Keeps eyebrow, accent headline, and subheadline identical across sections
 * so each section file does not redeclare the same markup.
 */

interface SectionHeadingProps {
  /** Unique id referenced by the section's aria-labelledby. */
  headingId: string;
  eyebrow: string;
  headlinePrefix: string;
  headlineAccent: string;
  subheadline?: string;
  /** Distribution places its accent on a second line. */
  accentBlock?: boolean;
}

export function SectionHeading({
  headingId,
  eyebrow,
  headlinePrefix,
  headlineAccent,
  subheadline,
  accentBlock = false,
}: SectionHeadingProps) {
  return (
    <div className="border-b border-[#24282E] pb-8">
      <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
        <span className="inline-block h-2 w-2 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
        {eyebrow}
      </p>

      <h2
        id={headingId}
        className="mt-3 font-display text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F5F4EE] sm:text-[44px]"
      >
        {headlinePrefix}
        <span className={accentBlock ? "mt-1 block text-[#CCFF00]" : "text-[#CCFF00]"}>
          {headlineAccent}
        </span>
      </h2>

      {subheadline ? (
        <p className="mt-3 max-w-[56ch] font-sans text-[15px] leading-[1.6] text-[#A3AAB2]">
          {subheadline}
        </p>
      ) : null}
    </div>
  );
}
