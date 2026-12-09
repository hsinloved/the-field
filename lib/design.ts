import type { Tone } from "./types";

export const TONE_ACCENT: Record<Tone, string> = {
  still: "#8a8a7a",
  focused: "#5a7a8a",
  kinetic: "#8a6a5a",
};

/** Still and Kinetic registers caption in italics; Focused stays upright. */
export const TONE_ITALIC: Record<Tone, boolean> = {
  still: true,
  focused: false,
  kinetic: true,
};

export const TONE_LABEL: Record<Tone, string> = {
  still: "Still",
  focused: "Focused",
  kinetic: "Kinetic",
};
