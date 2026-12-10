"use client";

import { useId, useState } from "react";
import Sheet from "./Sheet";
import type { Product, Tone } from "@/lib/types";
import { TONE_ACCENT } from "@/lib/design";

interface Props {
  product: Product | null;
  tone: Tone;
  onClose: () => void;
}

/**
 * Product detail half-sheet. Information hierarchy is fixed by the brief:
 * Context → Behavioural signal → Pairing → Specs (collapsed) → Price.
 */
export default function PeekSheet({ product, tone, onClose }: Props) {
  const [specsOpen, setSpecsOpen] = useState(false);
  const specsId = useId();
  const accent = TONE_ACCENT[tone];

  return (
    <Sheet
      open={!!product}
      onClose={() => {
        setSpecsOpen(false);
        onClose();
      }}
      title={product?.name ?? ""}
      eyebrow={product?.maker}
    >
      {product && (
        <article className="pt-2">

          <Section title="In context" accent={accent}>
            <p className="font-display text-[20px] font-light italic leading-snug">{product.context}</p>
          </Section>
          <Section title="How it behaves" accent={accent}>
            <p className="text-[16px] leading-relaxed">{product.behaviour}</p>
          </Section>
          <Section title="Pairs with" accent={accent}>
            <p className="text-[16px] leading-relaxed text-stone-dark">{product.pairing}</p>
          </Section>

          <div className="border-t border-rule">
            <button
              type="button"
              className="label flex min-h-12 w-full items-center justify-between text-stone-dark active:opacity-60"
              aria-expanded={specsOpen}
              aria-controls={specsId}
              onClick={() => setSpecsOpen((v) => !v)}
            >
              Specifications <span aria-hidden>{specsOpen ? "−" : "+"}</span>
            </button>
            {specsOpen && (
              <dl id={specsId} className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-mono text-[12px] text-stone-dark">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="flex items-baseline justify-between border-t border-rule pt-4">
            <span className="label text-stone-dark">Price</span>
            <span className="font-mono text-[17px]">£{product.price}</span>
          </div>
        </article>
      )}
    </Sheet>
  );
}

function Section({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      {/* Accent is a mark, not text colour: tone accents are under 4.5:1 on paper. */}
      <h3 className="label mb-2 flex items-center gap-2 text-stone-dark">
        <span className="inline-block h-1.5 w-1.5" style={{ background: accent }} aria-hidden="true" />
        {title}
      </h3>
      {children}
    </section>
  );
}
