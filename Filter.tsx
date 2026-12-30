import { useState, useEffect, useId, useRef } from "react";
export default function Filter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const items = ["", ...options],
    id = useId();
  const [active, set] = useState(-1);
  const open = active >= 0;
  const root = useRef<HTMLDivElement>(null);
  const search = useRef({ time: 0, term: "" });
  const choose = (n: number) => {
    onChange(items[n]);
    set(-1);
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) set(-1);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(id + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, id]);
  return (
    <div className="filter" ref={root}>
      <button
        role="combobox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label + ", " + (value || "All")}
        aria-activedescendant={open ? id + active : undefined}
        data-selected={!!value}
        onBlur={() => set(-1)}
        onClick={() => set(open ? -1 : items.indexOf(value))}
        onKeyDown={(e) => {
          const k = e.key;
          if (k === "Tab") {
            set(-1);
            return;
          }
          if (k === "Escape") {
            set(-1);
            return;
          }
          if (k === "ArrowDown" || k === "ArrowUp")
            set(
              open
                ? (active + (k === "ArrowDown" ? 1 : items.length - 1)) %
                    items.length
                : items.indexOf(value),
            );
          else if (k === "Home") set(0);
          else if (k === "End") set(items.length - 1);
          else if (k === " " || k === "Enter") {
            if (open) choose(active);
            else set(items.indexOf(value));
          } else if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
            const now = Date.now(),
              term =
                (now - search.current.time > 700 ? "" : search.current.term) +
                k.toLowerCase();
            search.current = { time: now, term };
            const match = items.findIndex((x) =>
              x.toLowerCase().startsWith(term),
            );
            if (match >= 0) set(match);
          } else return;
          e.preventDefault();
        }}
      >
        <span>{value || label}</span>
        <svg width="12" height="8" aria-hidden="true">
          <path
            d="M1 1L6 6L11 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </button>
      <div
        id={id}
        role="listbox"
        aria-label={label}
        hidden={!open}
        onMouseDown={(e) => e.preventDefault()}
      >
        {items.map((x, n) => (
          <div
            role="option"
            aria-selected={value === x}
            id={id + n}
            key={x}
            className={active === n ? "highlight" : ""}
            onClick={() => choose(n)}
          >
            {x ||
              "All " +
                (label === "Country" ? "countries" : label.toLowerCase() + "s")}
          </div>
        ))}
      </div>
    </div>
  );
}
