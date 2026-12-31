import type { Filter } from "./books.ts";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "to-read", label: "To read" },
  { value: "reading", label: "Reading" },
  { value: "finished", label: "Finished" },
];

interface Props {
  filter: Filter;
  onChange: (filter: Filter) => void;
}

export function FilterBar({ filter, onChange }: Props) {
  return (
    <div className="filters" role="group" aria-label="Show">
      {filters.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === filter}
          onClick={() => {
            onChange(value);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
