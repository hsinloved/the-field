import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Frame, Product, Thread } from "../types";
import { curationProblems, threadProductIds } from "../curation";
import { THREADS } from "./threads";
import { PRODUCT_INDEX } from "./products";

/**
 * Single entry point for content. Reads from Supabase when
 * NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set;
 * otherwise serves the bundled placeholder data so the app always runs.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

export const contentSource: "supabase" | "local" = supabase ? "supabase" : "local";

interface ThreadRow {
  slug: string;
  title: string;
  location: string;
  season: string;
  movement: Thread["movement"];
  tone: Thread["tone"];
  format: Thread["format"];
  temperature: Thread["temperature"];
  terrain: Thread["terrain"];
  pace: Thread["pace"];
  person_name: string;
  person_note: string;
  curator_note: string;
  frames: {
    id: string;
    position: number;
    phase: Frame["phase"];
    time_label: string;
    caption: string;
    atmosphere_from: string;
    atmosphere_to: string;
    image_url: string | null;
    annotations: { product_id: string; x: number; y: number }[];
  }[];
}

const THREAD_SELECT = `
  slug, title, location, season, movement, tone, format, temperature, terrain, pace,
  person_name, person_note, curator_note,
  frames ( id, position, phase, time_label, caption, atmosphere_from, atmosphere_to, image_url,
           annotations ( product_id, x, y ) )
`;

function toThread(r: ThreadRow): Thread {
  return {
    slug: r.slug,
    title: r.title,
    location: r.location,
    season: r.season,
    movement: r.movement,
    tone: r.tone,
    format: r.format,
    temperature: r.temperature,
    terrain: r.terrain,
    pace: r.pace,
    person: { name: r.person_name, note: r.person_note },
    curatorNote: r.curator_note,
    frames: [...r.frames]
      .sort((a, b) => a.position - b.position)
      .map((f) => ({
        id: f.id,
        phase: f.phase,
        time: f.time_label,
        caption: f.caption,
        atmosphere: [f.atmosphere_from, f.atmosphere_to],
        image: f.image_url ?? undefined,
        annotations: f.annotations.map((a) => ({ productId: a.product_id, x: Number(a.x), y: Number(a.y) })),
      })),
  };
}

interface ProductRow {
  id: string;
  name: string;
  maker: string;
  context: string;
  behaviour: string;
  pairing: string;
  specs: Record<string, string>;
  price: number;
}

async function fetchProducts(ids: string[]): Promise<Record<string, Product>> {
  if (!supabase) return PRODUCT_INDEX;
  if (ids.length === 0) return {};
  const { data, error } = await supabase
    .from("products")
    .select("id, name, maker, context, behaviour, pairing, specs, price")
    .in("id", ids);
  if (error) throw new Error(`Supabase products: ${error.message}`);
  return Object.fromEntries((data as ProductRow[]).map((p) => [p.id, { ...p, price: Number(p.price) }]));
}

/** Drops (and logs) any thread that breaks a curation rule instead of crashing the page. */
function keepValid(threads: Thread[], products: Record<string, Product>): Thread[] {
  return threads.filter((t) => {
    const problems = curationProblems(t, products);
    if (problems.length) console.error(`[field-log] hiding thread "${t.slug}": ${problems.join("; ")}`);
    return problems.length === 0;
  });
}

export async function getThreads(): Promise<Thread[]> {
  if (!supabase) return THREADS;
  const { data, error } = await supabase
    .from("threads")
    .select(THREAD_SELECT)
    .eq("published", true)
    .order("sort_order");
  if (error) throw new Error(`Supabase threads: ${error.message}`);
  const threads = (data as unknown as ThreadRow[]).map(toThread);
  const products = await fetchProducts([...new Set(threads.flatMap(threadProductIds))]);
  return keepValid(threads, products);
}

export async function getThreadWithProducts(
  slug: string,
): Promise<{ thread: Thread; products: Record<string, Product> } | null> {
  let thread: Thread | undefined;
  if (!supabase) {
    thread = THREADS.find((t) => t.slug === slug);
  } else {
    const { data, error } = await supabase
      .from("threads")
      .select(THREAD_SELECT)
      .eq("published", true)
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(`Supabase thread: ${error.message}`);
    thread = data ? toThread(data as unknown as ThreadRow) : undefined;
  }
  if (!thread) return null;
  const products = await fetchProducts(threadProductIds(thread));
  if (keepValid([thread], products).length === 0) return null;
  // Only ship the products this story actually uses.
  const used = Object.fromEntries(threadProductIds(thread).map((id) => [id, products[id]]));
  return { thread, products: used };
}
