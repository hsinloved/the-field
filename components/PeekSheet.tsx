"use client";

import { useState } from "react";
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
  const accent = TONE_ACCENT[tone];

  return (
    <Sheet open={!!product} onClose={() => { setSpecsOpen(false); onClose(); }} label={product?.name ?? "Product"}>
      {product && (
        <article>
          <p className="label mb-1 text-stone">{product.maker}</p>
          <h2 className="mb-6 font-display text-[30px] font-light leading-tight">{product.name}</h2>

          <Section title="In context" accent={accent}>
            <p className="font-display text-[20px] font-light italic leading-snug">{product.context}</p>
          </Section>
          <Section title="How it behaves" accent={accent}>
            <p className="text-[15px] leading-relaxed">{product.behaviour}</p>
          </Section>
          <Section title="Pairs with" accent={accent}>
            <p className="text-[15px] leading-relaxed text-stone-dark">{product.pairing}</p>
          </Section>

          <div className="border-t border-rule">
            <button
              type="button"
              className="label flex w-full items-center justify-between py-4 text-stone-dark"
              aria-expanded={specsOpen}
              onClick={() => setSpecsOpen((v) => !v)}
            >
              Specifications <span aria-hidden>{specsOpen ? "−" : "+"}</span>
            </button>
            {specsOpen && (
              <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[13px]">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-mono text-[11px] text-stone">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="flex items-baseline justify-between border-t border-rule pt-4">
            <span className="label text-stone">Price</span>
            <span className="font-mono text-[15px]">£{product.price}</span>
          </div>
        </article>
      )}
    </Sheet>
  );
}

function Section({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="label mb-2" style={{ color: accent }}>{title}</h3>
      {children}
    </section>
  );
}
