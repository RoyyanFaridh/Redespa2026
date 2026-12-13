
"use client";

import React, { useId } from "react";

export interface PaginationProps<T extends number = number> {
  currentPage: number;
  totalPages: number;
  itemsPerPage: T;
  perPageOptions: readonly T[] | T[];
  onItemsPerPageChange: (value: T) => void;
  onGoToPage: (page: number) => void;
  className?: string;
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
) {
  const pages: (number | "ellipsis")[] = [];

  if (totalPages <= 0) return pages;

  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }

    return pages;
  }

  pages.push(1);

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);

  return pages;
}

export function Pagination<T extends number = number>({
  currentPage,
  totalPages,
  itemsPerPage,
  perPageOptions,
  onItemsPerPageChange,
  onGoToPage,
  className = "",
}: PaginationProps<T>) {
  const selectId = useId();

  const safeTotalPages = Math.max(0, Math.floor(totalPages));
  const safeCurrentPage =
    safeTotalPages > 0
      ? Math.min(Math.max(1, Math.floor(currentPage)), safeTotalPages)
      : 0;

  const pageNumbers = getPageNumbers(
    safeCurrentPage,
    safeTotalPages,
  );

  const isFirstPage = safeCurrentPage <= 1;
  const isLastPage =
    safeTotalPages === 0 || safeCurrentPage >= safeTotalPages;

  return (
    <div
      className={[
        "mt-4 flex flex-col gap-3 rounded-xl",
        "border border-[#E5EAE6] bg-white px-3.5 py-3 shadow-xs",
        "sm:flex-row sm:items-center sm:justify-between",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-[#78827C]">
        <label htmlFor={selectId}>Tampilkan</label>

        <select
          id={selectId}
          value={itemsPerPage}
          onChange={(event) =>
            onItemsPerPageChange(Number(event.target.value) as T)
          }
          className={[
            "cursor-pointer rounded-lg border border-[#E5EAE6]",
            "bg-white px-2 py-1 text-[11px] text-[#202824]",
            "outline-none transition-colors",
            "hover:border-[#287A50]",
            "focus:border-[#287A50] focus:ring-2 focus:ring-[#65B98A]/30",
          ].join(" ")}
        >
          {perPageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <span>per halaman</span>
      </div>

      <nav
        aria-label="Pagination"
        className="flex min-w-0 items-center justify-between gap-1 sm:justify-end"
      >
        <button
          type="button"
          onClick={() => onGoToPage(safeCurrentPage - 1)}
          disabled={isFirstPage}
          aria-label="Halaman sebelumnya"
          className={[
            "inline-flex h-8 w-8 shrink-0 items-center justify-center",
            "rounded-lg border border-[#E5EAE6] bg-white text-[#78827C]",
            "transition-colors",
            "hover:border-[#287A50] hover:text-[#287A50]",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[#65B98A]/40",
            "disabled:cursor-not-allowed disabled:opacity-40",
          ].join(" ")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m15 18-6-6 6-6"
            />
          </svg>
        </button>

        <div className="flex min-w-0 items-center gap-1">
          {pageNumbers.map((page, index) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center text-[11px] text-[#78827C]"
              >
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onGoToPage(page)}
                aria-label={`Halaman ${page}`}
                aria-current={
                  page === safeCurrentPage ? "page" : undefined
                }
                className={[
                  "inline-flex h-8 w-8 shrink-0 items-center justify-center",
                  "rounded-lg text-[11px] font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2",
                  "focus-visible:ring-[#65B98A]/40",
                  page === safeCurrentPage
                    ? "bg-[#287A50] text-white shadow-xs"
                    : "border border-[#E5EAE6] bg-white text-[#202824] hover:border-[#287A50] hover:text-[#287A50]",
                ].join(" ")}
              >
                {page}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onGoToPage(safeCurrentPage + 1)}
          disabled={isLastPage}
          aria-label="Halaman berikutnya"
          className={[
            "inline-flex h-8 w-8 shrink-0 items-center justify-center",
            "rounded-lg border border-[#E5EAE6] bg-white text-[#78827C]",
            "transition-colors",
            "hover:border-[#287A50] hover:text-[#287A50]",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[#65B98A]/40",
            "disabled:cursor-not-allowed disabled:opacity-40",
          ].join(" ")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m9 18 6-6-6-6"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
}

export default Pagination;
