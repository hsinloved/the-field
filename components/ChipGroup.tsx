"use client";

interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly T[];
  selected: T[];
  onChange: (next: T[]) => void;
  /** Optional per-option accent colour shown when active. */
  accent?: (option: T) => string | undefined;
}

/** Reusable multi-select toggle chips. Square corners, hairline borders. */
export default function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onChange,
  accent,
}: ChipGroupProps<T>) {
  const toggle = (o: T) =>
    onChange(selected.includes(o) ? selected.filter((s) => s !== o) : [...selected, o]);

  return (
    <fieldset className="mb-6">
      <legend className="label mb-3 text-stone-dark">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = selected.includes(o);
          const c = accent?.(o) ?? "#1a1917";
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(o)}
              className="min-h-11 border px-4 text-[15px] transition-colors duration-150 active:opacity-70"
              style={{
                borderColor: on ? c : "#d8d3cb",
                background: on ? c : "transparent",
                color: on ? "#f6f4f0" : "#1a1917",
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
