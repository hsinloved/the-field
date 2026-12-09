import type { Thread } from "../types";
import { PRODUCT_INDEX } from "./products";

/**
 * Hardcoded threads. Replaced by a CMS in Sprint 2 (see README).
 * Placeholder content: people, places and makers are illustrative.
 */
export const THREADS: Thread[] = [
  {
    slug: "coastal-bothy-two-nights",
    title: "Two nights at the coastal bothy",
    location: "North-west coast",
    season: "Late autumn",
    movement: "Carrying",
    tone: "still",
    format: "standard",
    temperature: "Cold",
    terrain: "Coastal",
    pace: "Slow",
    person: { name: "Ines", note: "Walks the same coast every November" },
    curatorNote:
      "Ines packs the same way every year. Most of what she carries is older than the shop.",
    frames: [
      {
        id: "f1",
        phase: "Before",
        time: "Thu, 21:10",
        caption: "Everything on the floor first. Half of it goes back in the cupboard.",
        atmosphere: ["#3d3a34", "#6b655b"],
        annotations: [{ productId: "frame-pack-38", x: 62, y: 58 }],
      },
      {
        id: "f2",
        phase: "Approach",
        time: "Fri, 10:30",
        caption: "Six miles of cliff path. The wind decides the pace.",
        atmosphere: ["#55605f", "#9aa29b"],
        annotations: [
          { productId: "waxed-smock", x: 34, y: 44 },
          { productId: "wool-midlayer", x: 58, y: 66 },
        ],
      },
      {
        id: "f3",
        phase: "During",
        time: "Fri, 16:45",
        caption: "Stove lit before the bag is off.",
        atmosphere: ["#2b2621", "#7a5e45"],
        annotations: [{ productId: "enamel-mug", x: 48, y: 60 }],
      },
      {
        id: "f4",
        phase: "After",
        time: "Sun, 14:00",
        caption: "Walking out slower than walking in.",
        atmosphere: ["#6d7470", "#c2c3ba"],
        annotations: [],
      },
    ],
  },
  {
    slug: "ridge-at-first-light",
    title: "The ridge at first light",
    location: "Central fells",
    season: "Midsummer",
    movement: "Running",
    tone: "kinetic",
    format: "standard",
    temperature: "Mild",
    terrain: "Mountain",
    pace: "Fast",
    person: { name: "Tom", note: "Runs before the office opens" },
    curatorNote: "Tom carries less every year. This is the least we've seen.",
    frames: [
      {
        id: "f1",
        phase: "Before",
        time: "04:15",
        caption: "Kit laid out the night before. No decisions at four a.m.",
        atmosphere: ["#14161b", "#2e3240"],
        annotations: [{ productId: "head-torch", x: 50, y: 40 }],
      },
      {
        id: "f2",
        phase: "Approach",
        time: "04:50",
        caption: "Straight up the grass. The torch goes off halfway.",
        atmosphere: ["#2f3442", "#7a6a68"],
        annotations: [
          { productId: "fell-shoe", x: 40, y: 78 },
          { productId: "trail-vest", x: 60, y: 46 },
        ],
      },
      {
        id: "f3",
        phase: "During",
        time: "05:30",
        caption: "Sun on the ridge. Shell on for four minutes.",
        atmosphere: ["#a2765a", "#e2c3a0"],
        annotations: [{ productId: "wind-shell", x: 52, y: 50 }],
      },
      {
        id: "f4",
        phase: "After",
        time: "07:20",
        caption: "Back at the car. Coffee. Work at nine.",
        atmosphere: ["#7d8a8c", "#cfd3cd"],
        annotations: [],
      },
    ],
  },
  {
    slug: "quarry-in-may",
    title: "The quarry in May",
    location: "Flooded quarry, inland",
    season: "Spring",
    movement: "Submerged",
    tone: "focused",
    format: "minimal",
    temperature: "Cold",
    terrain: "Water",
    pace: "Slow",
    person: { name: "Ade", note: "Freediver, teaches breath-hold on weekends" },
    curatorNote: "Ade owns almost nothing for diving. What he does own he's had for years.",
    frames: [
      {
        id: "f1",
        phase: "Before",
        time: "08:00",
        caption: "Twenty minutes of breathing on the jetty. Nobody talks.",
        atmosphere: ["#26343a", "#5d7680"],
        annotations: [{ productId: "open-cell-suit", x: 46, y: 60 }],
      },
      {
        id: "f2",
        phase: "During",
        time: "08:40",
        caption: "Eleven degrees. Twenty metres. The light goes green, then grey.",
        atmosphere: ["#0f1d22", "#3c5a5f"],
        annotations: [{ productId: "low-volume-mask", x: 50, y: 36 }],
      },
      {
        id: "f3",
        phase: "After",
        time: "10:15",
        caption: "Hands around a cup until they work again.",
        atmosphere: ["#4b5b60", "#a5b1af"],
        annotations: [],
      },
    ],
  },
  {
    slug: "forest-boulders-afternoon",
    title: "An afternoon on forest boulders",
    location: "Mixed woodland, gritstone",
    season: "Autumn",
    movement: "Vertical",
    tone: "focused",
    format: "minimal",
    temperature: "Mild",
    terrain: "Forest",
    pace: "Steady",
    person: { name: "Mei", note: "Has been working the same problem since August" },
    curatorNote: "Mei didn't send. She came back the next week with the same two things.",
    frames: [
      {
        id: "f1",
        phase: "Approach",
        time: "13:20",
        caption: "Leaves on the landing. Brushed off, again.",
        atmosphere: ["#3a3a2a", "#7a7a55"],
        annotations: [{ productId: "chalk-bucket", x: 36, y: 72 }],
      },
      {
        id: "f2",
        phase: "During",
        time: "15:05",
        caption: "Same sloper. Twenty-two attempts. Feet slightly higher each time.",
        atmosphere: ["#2c3024", "#5f6b4a"],
        annotations: [{ productId: "climbing-shoe", x: 56, y: 64 }],
      },
      {
        id: "f3",
        phase: "After",
        time: "17:00",
        caption: "Light gone. Skin gone. Next week.",
        atmosphere: ["#1c1d18", "#45473a"],
        annotations: [],
      },
    ],
  },
  {
    slug: "winter-surf-before-work",
    title: "Winter surf before work",
    location: "East-facing beach break",
    season: "January",
    movement: "Submerged",
    tone: "kinetic",
    format: "standard",
    temperature: "Cold",
    terrain: "Coastal",
    pace: "Fast",
    person: { name: "Sam", note: "Surfs most weekdays, October to March" },
    curatorNote: "Sam says the winter sessions are the only ones that count.",
    frames: [
      {
        id: "f1",
        phase: "Before",
        time: "06:45",
        caption: "Checking it from the car. Engine still running.",
        atmosphere: ["#202630", "#4e5866"],
        annotations: [{ productId: "steel-flask", x: 64, y: 70 }],
      },
      {
        id: "f2",
        phase: "During",
        time: "07:10",
        caption: "Head-high and glassy. Ice-cream headache on the first duck-dive.",
        atmosphere: ["#3d4f5c", "#9fb3bb"],
        annotations: [{ productId: "winter-hood", x: 48, y: 38 }],
      },
      {
        id: "f3",
        phase: "After",
        time: "08:20",
        caption: "Changing on the verge in the sleet. Worth it.",
        atmosphere: ["#59606a", "#b7bcbe"],
        annotations: [{ productId: "changing-robe", x: 50, y: 56 }],
      },
    ],
  },
  {
    slug: "three-days-by-the-lake",
    title: "Three days by the lake, going nowhere",
    location: "Lake shore, upland",
    season: "Late summer",
    movement: "Still",
    tone: "still",
    format: "standard",
    temperature: "Warm",
    terrain: "Lakeside",
    pace: "Slow",
    person: { name: "Ruth & Kofi", note: "Take one trip a year with no plan" },
    curatorNote: "They read, swam, and moved the chairs twice. That was the trip.",
    frames: [
      {
        id: "f1",
        phase: "Approach",
        time: "Day 1, 15:00",
        caption: "The pitch chosen for the view and the shade, in that order.",
        atmosphere: ["#4f5a43", "#a9b08c"],
        annotations: [{ productId: "canvas-tarp", x: 50, y: 34 }],
      },
      {
        id: "f2",
        phase: "During",
        time: "Day 2, 11:00",
        caption: "Nothing scheduled. Chairs facing the water.",
        atmosphere: ["#6d7b6a", "#d6d6c0"],
        annotations: [{ productId: "camp-chair", x: 42, y: 70 }],
      },
      {
        id: "f3",
        phase: "During",
        time: "Day 2, 21:30",
        caption: "The lake goes flat. Blanket over both knees.",
        atmosphere: ["#24262a", "#5c5148"],
        annotations: [
          { productId: "wool-blanket", x: 54, y: 66 },
          { productId: "enamel-mug", x: 30, y: 58 },
        ],
      },
      {
        id: "f4",
        phase: "After",
        time: "Day 3, 10:00",
        caption: "Packing up slowly, on purpose.",
        atmosphere: ["#7b8576", "#d8d9cd"],
        annotations: [],
      },
    ],
  },
];

/** Distinct products appearing in a thread, in order of first appearance. */
export function threadProductIds(thread: Thread): string[] {
  const seen = new Set<string>();
  for (const f of thread.frames) for (const a of f.annotations) seen.add(a.productId);
  return [...seen];
}

export function getThread(slug: string): Thread | undefined {
  return THREADS.find((t) => t.slug === slug);
}

/**
 * Enforces the curation rules from the brief. Throws at build/dev time so
 * an over-stuffed thread can never ship.
 */
export function validateThread(t: Thread): void {
  const n = threadProductIds(t).length;
  const [min, max] = t.format === "minimal" ? [1, 2] : [3, 7];
  if (n < min || n > max)
    throw new Error(`Thread "${t.slug}" has ${n} products; ${t.format} threads need ${min}–${max}.`);
  if (!t.curatorNote.trim()) throw new Error(`Thread "${t.slug}" is missing a curator note.`);
  for (const f of t.frames)
    for (const a of f.annotations)
      if (!PRODUCT_INDEX[a.productId])
        throw new Error(`Thread "${t.slug}" references unknown product "${a.productId}".`);
}

THREADS.forEach(validateThread);
