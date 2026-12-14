
import React from "react";

export type FormRadioOption = {
  value: string;
  label: string;
};

type FormRadioGroupProps = {
  name: string;
  label: string;
  options: FormRadioOption[];
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  error?: string;
};

export function FormRadioGroup({
  name,
  label,
  options,
  value,
  onChange,
  helperText,
  error,
}: FormRadioGroupProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[10px] font-medium text-[#202824]">
        {label}
      </legend>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const selected = value === option.value;

          return (
            <label
              key={option.value}
              className={[
                "flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2",
                "transition-colors duration-150",
                selected
                  ? "border-[#287A50] bg-[#E6F2EA] text-[#287A50]"
                  : "border-[#E5EAE6] bg-white text-[#78827C] hover:bg-[#F5F7F5]",
              ].join(" ")}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="h-3.5 w-3.5 shrink-0 accent-[#287A50]"
              />

              <span className="min-w-0 text-[10px] font-medium leading-4">
                {option.label}
              </span>
            </label>
          );
        })}
      </div>

      {helperText && !error && (
        <p className="mt-1.5 text-[9px] leading-4 text-[#78827C]">
          {helperText}
        </p>
      )}

      {error && (
        <p className="mt-1.5 text-[9px] leading-4 text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}
