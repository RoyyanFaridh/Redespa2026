
"use client";

import React, { useId } from "react";

export interface CheckboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  label?: string;
  options: CheckboxOption[];
  values: string[];
  onChange: (values: string[]) => void;
  helperText?: string;
  error?: string;
  className?: string;
}

export function CheckboxGroup({
  label,
  options,
  values,
  onChange,
  helperText,
  error,
  className = "",
}: CheckboxGroupProps) {
  const generatedId = useId();
  const messageId = `${generatedId}-message`;

  const description = error || helperText;

  function toggle(value: string) {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
    } else {
      onChange([...values, value]);
    }
  }

  return (
    <fieldset
      className={className}
      aria-invalid={error ? true : undefined}
      aria-describedby={description ? messageId : undefined}
    >
      {label && (
        <legend className="mb-2 text-[11px] font-medium text-[#202824]">
          {label}
        </legend>
      )}

      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => {
          const checked = values.includes(option.value);
          const checkboxId = `${generatedId}-${index}`;

          return (
            <label
              key={option.value}
              htmlFor={checkboxId}
              className={[
                "flex cursor-pointer items-center gap-1.5",
                "rounded-xl border px-3 py-2",
                "text-[11px] font-medium select-none",
                "transition-colors duration-150",
                "has-[:focus-visible]:outline-none",
                "has-[:focus-visible]:ring-2",
                "has-[:focus-visible]:ring-[#65B98A]/40",
                option.disabled
                  ? "cursor-not-allowed opacity-50"
                  : "",
                checked
                  ? "border-[#287A50] bg-[#E6F2EA] text-[#287A50]"
                  : "border-[#E5EAE6] bg-white text-[#202824] hover:border-[#287A50]/40",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <input
                id={checkboxId}
                type="checkbox"
                value={option.value}
                className="peer sr-only"
                checked={checked}
                disabled={option.disabled}
                onChange={() => toggle(option.value)}
              />

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className={`h-3 w-3 shrink-0 transition-opacity duration-100 ${checked ? "opacity-100" : "opacity-0"
                  }`}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 6 9 17l-5-5"
                />
              </svg>

              <span>{option.label}</span>
            </label>
          );
        })}
      </div>

      {description && (
        <p
          id={messageId}
          className={`mt-1.5 text-[9px] ${error ? "text-red-600" : "text-[#78827C]"
            }`}
        >
          {description}
        </p>
      )}
    </fieldset>
  );
}

export default CheckboxGroup;
