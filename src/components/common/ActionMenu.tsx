"use client";

import React, {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { IconButton } from "./IconButton";

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "danger";
  icon?: ReactNode;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  trigger?: ReactNode;
  align?: "left" | "right";
  className?: string;
}

export function ActionMenu({
  items,
  trigger,
  align = "right",
  className = "",
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    const firstItem =
      menuRef.current?.querySelector<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      );

    firstItem?.focus();

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function handleTriggerKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((current) => !current);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleItemClick(item: ActionMenuItem) {
    if (item.disabled) return;

    item.onClick();
    setOpen(false);
  }

  return (
    <div
      ref={ref}
      className={["relative inline-block", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        className="cursor-pointer"
      >
        {trigger ?? (
          <IconButton
            variant="neutral"
            size="sm"
            label="Menu opsi"
            bordered
            aria-expanded={open}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <circle cx="12" cy="5" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </IconButton>
        )}
      </div>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className={[
            "absolute z-50 mt-1 min-w-[160px]",
            "rounded-xl border border-[#E5EAE6]",
            "bg-white py-1 shadow-lg",
            "transition-all duration-150 motion-reduce:transition-none",
            align === "right"
              ? "right-0 origin-top-right"
              : "left-0 origin-top-left",
          ].join(" ")}
        >
          {items.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => handleItemClick(item)}
              className={[
                "flex w-full items-center gap-2",
                "px-3.5 py-2 text-left text-[11px]",
                "transition-colors duration-100",
                "focus-visible:outline-none focus-visible:bg-[#F5F7F5]",
                item.disabled
                  ? "cursor-not-allowed opacity-40"
                  : item.variant === "danger"
                    ? "text-red-600 hover:bg-red-50 active:bg-red-100"
                    : "text-[#202824] hover:bg-[#F5F7F5] active:bg-[#E5EAE6]",
              ].join(" ")}
            >
              {item.icon && (
                <span
                  className="flex h-3.5 w-3.5 shrink-0 items-center justify-center"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
              )}

              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActionMenu;