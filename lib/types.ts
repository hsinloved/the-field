/**
 * Domain model for The Field Log.
 * Shapes mirror the planned CMS schema so the hardcoded data can be swapped
 * for Sanity/Supabase in Sprint 2 without touching components.
 */

export type MovementType = "Carrying" | "Running" | "Vertical" | "Submerged" | "Still";
export type Tone = "still" | "focused" | "kinetic";
export type ThreadFormat = "standard" | "minimal";
export type Temperature = "Cold" | "Mild" | "Warm";
export type Terrain = "Coastal" | "Mountain" | "Forest" | "Water" | "Lakeside";
export type Pace = "Slow" | "Steady" | "Fast";
export type TripPhase = "Before" | "Approach" | "During" | "After";

export interface Product {
  id: string;
  name: string;
  maker: string;
  /** Where/why it appears: the situation it earns its place in. */
  context: string;
  /** How it actually behaves in use — observed, not marketed. */
  behaviour: string;
  /** What it works alongside. */
  pairing: string;
  /** Collapsed by default. */
  specs: Record<string, string>;
  /** Price in GBP. Shown last. */
  price: number;
}

export interface Annotation {
  productId: string;
  /** Position of the annotation marker, as % of frame. */
  x: number;
  y: number;
}

export interface Frame {
  id: string;
  phase: TripPhase;
  /** Time-of-day or elapsed marker, e.g. "05:40" or "Day 2". */
  time: string;
  caption: string;
  /** Two-stop gradient: the frame's palette, and the placeholder while the image loads. */
  atmosphere: [string, string];
  /** Portrait image for the frame (path under /public or an absolute URL). */
  image?: string;
  annotations: Annotation[];
}

export interface Person {
  name: string;
  /** Short descriptor, e.g. "Mountain guide, Kendal". */
  note: string;
}

export interface Thread {
  slug: string;
  title: string;
  location: string;
  season: string;
  movement: MovementType;
  tone: Tone;
  format: ThreadFormat;
  temperature: Temperature;
  terrain: Terrain;
  pace: Pace;
  person: Person;
  /** Required: the shop's quiet, observational voice. */
  curatorNote: string;
  frames: Frame[];
}
