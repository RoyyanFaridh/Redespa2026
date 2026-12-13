"use client";

import React, {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function FilterDropdown({
  label,
  options,
  value,
  onChange,
  placeholder = "Semua",
  className = "",
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function selectOption(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const firstOption =
        event.currentTarget.querySelector<HTMLButtonElement>(
          '[role="menuitem"]',
        );

      firstOption?.focus();
    }
  }

  return (
    <div
      ref={ref}
      className={["relative inline-block", className]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className={[
          "inline-flex h-9 items-center gap-1.5",
          "rounded-xl border border-[#E5EAE6]",
          "bg-white px-3 text-[11px] text-[#202824]",
          "shadow-xs transition-colors duration-150",
          "hover:border-[#287A50]/40",
          "focus-visible:outline-none focus-visible:ring-2",
          "focus-visible:ring-[#65B98A]/30",
        ].join(" ")}
      >
        <span className="text-[9px] font-medium text-[#78827C]">
          {label}:
        </span>

        <span className="font-medium">
          {selected?.label ?? placeholder}
        </span>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={[
            "h-3 w-3 transition-transform duration-150",
            open ? "rotate-180" : "",
          ].join(" ")}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m6 9 6 6 6-6"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          onKeyDown={handleKeyDown}
          className={[
            "absolute left-0 z-50 mt-1 min-w-[160px]",
            "rounded-xl border border-[#E5EAE6]",
            "bg-white py-1 shadow-lg",
          ].join(" ")}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => selectOption("")}
            className={[
              "flex w-full items-center justify-between gap-3",
              "px-3.5 py-2 text-left text-[11px]",
              "transition-colors hover:bg-[#F5F7F5]",
              !value
                ? "font-medium text-[#287A50]"
                : "text-[#202824]",
            ].join(" ")}
          >
            <span>{placeholder}</span>

            {!value && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m5 12 4 4L19 6"
                />
              </svg>
            )}
          </button>

          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="menuitem"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => selectOption(option.value)}
                className={[
                  "flex w-full items-center justify-between gap-3",
                  "px-3.5 py-2 text-left text-[11px]",
                  "transition-colors hover:bg-[#F5F7F5]",
                  isSelected
                    ? "font-medium text-[#287A50]"
                    : "text-[#202824]",
                ].join(" ")}
              >
                <span>{option.label}</span>

                {isSelected && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m5 12 4 4L19 6"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;