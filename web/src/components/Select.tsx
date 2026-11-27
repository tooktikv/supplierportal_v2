"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Text shown while nothing is chosen. */
  placeholder?: string;
  /** Adds the placeholder as the first row so the choice can be cleared. */
  clearable?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  onBlur?: () => void;
}

const MAX_LIST = 260;
const GAP = 4;

/** The portal's dropdown: replaces the browser's native <select> so every device shows the same list. */
export default function Select({ id, value, onChange, options, placeholder = "", clearable, disabled, ariaLabel, className = "", onBlur }: SelectProps) {
  const listId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [style, setStyle] = useState<CSSProperties>({});

  const items: SelectOption[] = clearable ? [{ value: "", label: placeholder }, ...options] : options;
  const selected = items.findIndex((item) => item.value === value && (value !== "" || clearable));
  const current = value === "" ? undefined : options.find((item) => item.value === value);

  const place = () => {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom - GAP - 8;
    const above = rect.top - GAP - 8;
    const up = below < 160 && above > below;
    setStyle({
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(MAX_LIST, up ? above : below),
      ...(up ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP }),
    });
  };

  const openList = () => {
    if (disabled) return;
    place();
    setActive(selected >= 0 ? selected : Math.max(0, items.findIndex((item) => !item.disabled)));
    setOpen(true);
  };

  const close = () => setOpen(false);

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    close();
    if (item.value !== value) onChange(item.value);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!trigger.current?.contains(target) && !list.current?.contains(target)) close();
    };
    const reposition = (e: Event) => {
      // Scrolling inside the list itself must not move it.
      if (list.current?.contains(e.target as Node)) return;
      place();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const move = (from: number, step: 1 | -1) => {
    for (let i = from + step; i >= 0 && i < items.length; i += step) if (!items[i].disabled) return i;
    return from;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => move(a, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => move(a, -1));
        break;
      case "Home":
        e.preventDefault();
        setActive(move(-1, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(move(items.length, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        // Closes the list only; a surrounding dialog must stay open. React listens on document here, so the native event is stopped as well.
        e.preventDefault();
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation();
        close();
        break;
      case "Tab":
        close();
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          const now = Date.now();
          typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
          const hit = items.findIndex((item) => !item.disabled && item.label.toLowerCase().startsWith(typed.current.text));
          if (hit >= 0) setActive(hit);
        }
    }
  };

  return (
    <div className="ui-select">
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        className={`field-control ui-select-trigger ${current ? "" : "is-placeholder"} ${className}`}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (!open) onBlur?.();
        }}
      >
        <span className="ui-select-value">{current ? current.label : placeholder}</span>
        <svg className="ui-select-chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 6l4.5 4.5L12.5 6" />
        </svg>
      </button>
      {open &&
        createPortal(
          <ul ref={list} id={listId} role="listbox" className="ui-select-list" style={style}>
            {items.map((item, index) => (
              <li
                key={`${item.value}-${index}`}
                id={`${listId}-${index}`}
                data-index={index}
                role="option"
                aria-selected={index === selected}
                aria-disabled={item.disabled || undefined}
                className={`ui-select-option ${index === active ? "active" : ""} ${index === selected ? "selected" : ""} ${item.disabled ? "disabled" : ""} ${item.value === "" ? "is-placeholder" : ""}`}
                // Keeps focus on the trigger so choosing an option does not count as leaving the field.
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => !item.disabled && setActive(index)}
                onClick={() => choose(index)}
              >
                <span>{item.label}</span>
                {index === selected && <span aria-hidden="true">✓</span>}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}
