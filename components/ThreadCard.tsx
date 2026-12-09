import Link from "next/link";
import type { Thread } from "@/lib/types";
import { TONE_ACCENT } from "@/lib/design";
import { threadProductIds } from "@/lib/data/threads";

export default function ThreadCard({ thread }: { thread: Thread }) {
  const accent = TONE_ACCENT[thread.tone];
  const count = threadProductIds(thread).length;
  const [a, b] = thread.frames[0].atmosphere;

  return (
    <Link href={`/thread/${thread.slug}`} className="group block">
      <article>
        <div
          className="relative aspect-[4/5] w-full overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${a}, ${b})` }}
        >
          <div className="absolute left-4 top-4 flex gap-2">
            <span className="label bg-paper/90 px-2 py-1 text-ink">{thread.movement}</span>
            {thread.format === "minimal" && (
              <span className="label border border-paper/70 px-2 py-1 text-paper">Minimal kit</span>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 text-paper">
            <p className="label mb-2 opacity-80">
              {thread.location} · {thread.season}
            </p>
            <h2 className="font-display text-[30px] font-light leading-[1.05] transition-opacity group-hover:opacity-80">
              {thread.title}
            </h2>
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-rule py-3">
          <span className="label flex items-center gap-2 text-stone-dark">
            <span className="inline-block h-1.5 w-1.5" style={{ background: accent }} />
            {thread.person.name}
          </span>
          <span className="label text-stone">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
      </article>
    </Link>
  );
}
