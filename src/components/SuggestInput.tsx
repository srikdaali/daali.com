"use client";

import { useEffect, useRef, useState } from "react";

function highlight(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

type Props = {
  id: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  options: string[];
  tag?: string;
  placeholder?: string;
  autoFocus?: boolean;
};

/** Text input with the overlay's keyboard-navigable suggestion dropdown. */
export function SuggestInput({ id, value, onChange, onSubmit, options, tag, placeholder, autoFocus }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const q = value.trim();
  const matches = q ? options.filter((o) => o.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  const visible = open && matches.length > 0;

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setActive(-1);
  };

  return (
    <div ref={wrap} style={{ position: "relative" }}>
      <input
        type="text"
        id={id}
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        role="combobox"
        aria-expanded={visible}
        aria-controls={`${id}-list`}
        onFocus={(e) => {
          e.currentTarget.select();
          setOpen(true);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={(e) => {
          if (!visible) {
            if (e.key === "Enter") onSubmit();
            return;
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a < matches.length - 1 ? a + 1 : 0));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a > 0 ? a - 1 : matches.length - 1));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (active >= 0) pick(matches[active]);
            else {
              setOpen(false);
              onSubmit();
            }
          } else if (e.key === "Escape") {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      />
      <div id={`${id}-list`} role="listbox" className={`overlay-suggestions${visible ? " visible" : ""}`}>
        {visible &&
          matches.map((m, i) => (
            <div
              key={m}
              role="option"
              aria-selected={i === active}
              className={`overlay-suggestion${i === active ? " active" : ""}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(m)}
            >
              {highlight(m, q)}
              {tag && <span className="overlay-suggestion-tag">{tag}</span>}
            </div>
          ))}
      </div>
    </div>
  );
}
