interface Props {
  tags: string[];
  /** The chosen tag, or null for all of them. */
  tag: string | null;
  onChange: (tag: string | null) => void;
}

export function TagFilter({ tags, tag, onChange }: Props) {
  return (
    <div className="filters tag-filter" role="group" aria-label="Tag">
      {[null, ...tags].map((value) => (
        <button
          // No tag is empty, so the empty key is free for "All tags".
          key={value ?? ""}
          type="button"
          aria-pressed={value === tag}
          onClick={() => {
            onChange(value);
          }}
        >
          {value ?? "All tags"}
        </button>
      ))}
    </div>
  );
}
