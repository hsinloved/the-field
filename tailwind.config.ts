import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f6f4f0",
        ink: "#1a1917",
        stone: { DEFAULT: "#8a8580", light: "#b0aaa2", dark: "#6a6560" },
        rule: "#e4e0d9",
        tone: { still: "#8a8a7a", focused: "#5a7a8a", kinetic: "#8a6a5a" },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ['"DM Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      maxWidth: { app: "430px" },
      letterSpacing: { label: "0.18em" },
    },
  },
  plugins: [],
};
export default config;
