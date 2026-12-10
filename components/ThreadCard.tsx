"use client";

import Image from "next/image";
import Link from "next/link";
import type { Thread } from "@/lib/types";
import { TONE_ACCENT } from "@/lib/design";
import { threadProductIds } from "@/lib/curation";
import { FROM_FEED_KEY, writeSession } from "@/lib/session";

export default function ThreadCard({ thread, priority = false }: { thread: Thread; priority?: boolean }) {
  const accent = TONE_ACCENT[thread.tone];
  const count = threadProductIds(thread).length;
  const [a, b] = thread.frames[0].atmosphere;
  const cover = thread.frames[0].image;

  return (
    <Link
      href={`/thread/${thread.slug}`}
      prefetch={priority ? true : undefined}
      onClick={() => writeSession(FROM_FEED_KEY, true)}
      className="group block transition-opacity duration-150 active:opacity-80"
    >
      <article>
        {/* Fixed aspect ratio reserves space: no layout shift when photography lands. */}
        <div
          className="relative aspect-[4/5] w-full overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${a}, ${b})` }}
        >
          {cover && (
            <Image
              src={cover}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 430px) 100vw, 430px"
              className="object-cover"
            />
          )}
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="label bg-paper/95 px-2 py-1 text-ink">{thread.movement}</span>
            {thread.format === "minimal" && (
              <span className="label bg-ink/60 px-2 py-1 text-paper">Minimal kit</span>
            )}
          </div>
          {/* Scrim keeps title contrast on light atmospheres. */}
          <div
            className="absolute inset-x-0 bottom-0 p-4 pt-16 text-paper"
            style={{ background: "linear-gradient(to top, rgba(26,25,23,0.55), rgba(26,25,23,0))" }}
          >
            <p className="label mb-2">
              {thread.location} · {thread.season}
            </p>
            <h2 className="font-display text-[30px] font-light leading-[1.05]">{thread.title}</h2>
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-rule py-3">
          <span className="label flex items-center gap-2 text-stone-dark">
            <span className="inline-block h-1.5 w-1.5" style={{ background: accent }} aria-hidden="true" />
            {thread.person.name}
          </span>
          <span className="label text-stone-dark">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
      </article>
    </Link>
  );
}
