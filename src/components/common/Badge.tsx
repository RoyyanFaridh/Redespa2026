import React, { type ReactNode } from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export type BadgeSize = "sm" | "md";

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  BadgeVariant,
  { container: string; dot: string }
> = {
  success: {
    container: "border border-[#65B98A]/30 bg-[#E6F2EA] text-[#206440]",
    dot: "bg-[#287A50]",
  },
  warning: {
    container: "border border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  danger: {
    container: "border border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
  info: {
    container: "border border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  neutral: {
    container: "border border-[#E5EAE6] bg-[#F5F7F5] text-[#78827C]",
    dot: "bg-[#9AA39D]",
  },
};

const SIZE_STYLES: Record<BadgeSize, string> = {
  sm: "gap-1 px-2 py-0.5 text-[9px]",
  md: "gap-1.5 px-2.5 py-1 text-[10px]",
};

export function Badge({
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  className = "",
}: BadgeProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <span
      className={[
        "inline-flex shrink-0 select-none items-center rounded-full font-medium",
        SIZE_STYLES[size],
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {dot && (
        <span
          className={[
            "h-1.5 w-1.5 shrink-0 rounded-full",
            styles.dot,
          ].join(" ")}
          aria-hidden="true"
        />
      )}

      <span>{children}</span>
    </span>
  );
}

export default Badge;