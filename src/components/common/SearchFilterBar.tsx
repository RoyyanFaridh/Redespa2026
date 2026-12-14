
"use client";

import { useState } from "react";
import { SearchInput } from "./SearchInput";
import { Button } from "./Button";

export type SearchFilterSortOption<TKey extends string> = {
    label: string;
    key: TKey;
    direction: "asc" | "desc";
};

export type SearchFilterGroup = {
    id: string;
    label: string;
    options: string[];
    value: string[];
    onChange: (values: string[]) => void;
    selection?: "multiple" | "single";
    columnsClassName?: string;
};

type SortConfig<TKey extends string> = {
    key: TKey;
    direction: "asc" | "desc";
};

type Props<TKey extends string> = {
    search: string;
    setSearch: (value: string) => void;
    searchPlaceholder: string;
    inputSize?: "sm" | "md" | "lg";
    sortOptions: SearchFilterSortOption<TKey>[];
    sortConfig: SortConfig<TKey>;
    setSortConfig: (config: SortConfig<TKey>) => void;
    filterColumns: SearchFilterGroup[][];
    hasActiveFilters: boolean;
    onReset: () => void;
    title?: string;
    description?: string;
    sortTitle?: string;
    activeLabel?: string;
    resetLabel?: string;
    applyLabel?: string;
    maxHeight?: string;
};

export default function SearchFilterBar<TKey extends string>({
    search,
    setSearch,
    searchPlaceholder,
    inputSize = "md",
    sortOptions,
    sortConfig,
    setSortConfig,
    filterColumns,
    hasActiveFilters,
    onReset,
    title = "Filter & Urutkan",
    description = "Saring data dan atur urutan tampilan",
    sortTitle = "Urutkan",
    activeLabel = "Filter aktif:",
    resetLabel = "Reset Semua",
    applyLabel = "Selesai",
    maxHeight = "max-h-[48vh]",
}: Props<TKey>) {
    const [showFilter, setShowFilter] = useState(false);

    const activeFilterCount = filterColumns
        .flat()
        .reduce((total, group) => total + group.value.length, 0);

    const hasSearch = search.trim().length > 0;
    const hasActiveChips = activeFilterCount > 0 || hasSearch;

    function toggleOption(group: SearchFilterGroup, option: string) {
        if (group.selection === "single") {
            group.onChange(group.value.includes(option) ? [] : [option]);
            return;
        }

        group.onChange(
            group.value.includes(option)
                ? group.value.filter((value) => value !== option)
                : [...group.value, option],
        );
    }

    function removeOption(group: SearchFilterGroup, option: string) {
        group.onChange(group.value.filter((value) => value !== option));
    }

    function renderFilterGroup(group: SearchFilterGroup) {
        return (
            <section
                key={group.id}
                className="min-w-0 border-t border-gray-100 pt-3 first:border-t-0 first:pt-0"
            >
                <p className="mb-1.5 text-[11px] font-semibold text-gray-700">
                    {group.label}
                </p>

                <div
                    className={
                        group.columnsClassName ??
                        "grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-3 2xl:grid-cols-4"
                    }
                >
                    {group.options.map((option) => (
                        <label
                            key={option}
                            className="flex cursor-pointer select-none items-center gap-1.5 text-[11px] text-gray-600"
                        >
                            <input
                                type={group.selection === "single" ? "radio" : "checkbox"}
                                name={`filter-${group.id}`}
                                checked={group.value.includes(option)}
                                onChange={() => toggleOption(group, option)}
                                className="h-3.5 w-3.5 shrink-0 accent-[#287A50]"
                            />
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            </section>
        );
    }

    function renderFilterChip(group: SearchFilterGroup, value: string) {
        return (
            <span
                key={`${group.id}-${value}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAE6] bg-[#E6F2EA] px-2 py-0.5 text-[11px] font-medium text-[#206440]"
            >
                <span>
                    {group.label}: {value}
                </span>

                <button
                    type="button"
                    onClick={() => removeOption(group, value)}
                    aria-label={`Hapus filter ${group.label} ${value}`}
                    className="ml-0.5 hover:text-red-600"
                >
                    ×
                </button>
            </span>
        );
    }

    return (
        <div className="mb-4 w-full min-w-0 space-y-2">
            <div className="flex w-full min-w-0 items-center gap-2">
                <div className="w-0 min-w-0 flex-1">
                    <div className="w-full [&>*]:w-full">
                        <SearchInput
                            placeholder={searchPlaceholder}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            onClear={() => setSearch("")}
                            inputSize={inputSize}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowFilter((previous) => !previous)}
                    aria-expanded={showFilter}
                    className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-[11px] font-medium shadow-xs transition ${showFilter || hasActiveFilters
                            ? "border-[#65B98A] bg-[#E6F2EA] text-[#287A50] ring-2 ring-[#65B98A]/20"
                            : "border-[#E5EAE6] bg-white text-[#202824] hover:border-[#65B98A]/40 hover:bg-[#F0F4F1]"
                        }`}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                    >
                        <path
                            fillRule="evenodd"
                            d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z"
                            clipRule="evenodd"
                        />
                    </svg>

                    <span>Filter</span>

                    {activeFilterCount > 0 && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#287A50] px-1 text-[9px] font-bold text-white">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
            </div>

            {hasActiveChips && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="mr-1 text-[11px] font-medium text-[#78827C]">
                        {activeLabel}
                    </span>

                    {hasSearch && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAE6] bg-[#E6F2EA] px-2 py-0.5 text-[11px] font-medium text-[#206440]">
                            <span>Cari: &ldquo;{search.trim()}&rdquo;</span>

                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Hapus pencarian"
                                className="ml-0.5 hover:text-red-600"
                            >
                                ×
                            </button>
                        </span>
                    )}

                    {filterColumns.flatMap((column) =>
                        column.flatMap((group) =>
                            group.value.map((value) => renderFilterChip(group, value)),
                        ),
                    )}

                    <button
                        type="button"
                        onClick={onReset}
                        className="ml-1 text-[11px] font-semibold text-red-600 transition hover:text-red-700"
                    >
                        {resetLabel}
                    </button>
                </div>
            )}

            {showFilter && (
                <div
                    className={`mt-2.5 flex ${maxHeight} flex-col overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-lg shadow-black/5`}
                >
                    <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-2.5">
                        <div>
                            <h3 className="text-[12px] font-bold text-[#202824]">
                                {title}
                            </h3>

                            <p className="mt-0.5 text-[10px] text-[#78827C]">
                                {description}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowFilter(false)}
                            aria-label="Tutup filter"
                            className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                        >
                            ×
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
                        <div className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-2 lg:gap-x-8">
                            <div className="min-w-0 space-y-3">
                                <section className="min-w-0 border-t border-gray-100 pt-3 first:border-t-0 first:pt-0">
                                    <p className="mb-1.5 text-[11px] font-semibold text-gray-700">
                                        {sortTitle}
                                    </p>

                                    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                                        {sortOptions.map((option) => (
                                            <label
                                                key={`${option.key}-${option.direction}`}
                                                className="flex cursor-pointer select-none items-center gap-1.5 text-[11px] text-gray-600"
                                            >
                                                <input
                                                    type="radio"
                                                    name="search-filter-sort"
                                                    checked={
                                                        sortConfig.key === option.key &&
                                                        sortConfig.direction === option.direction
                                                    }
                                                    onChange={() =>
                                                        setSortConfig({
                                                            key: option.key,
                                                            direction: option.direction,
                                                        })
                                                    }
                                                    className="h-3.5 w-3.5 shrink-0 accent-[#287A50]"
                                                />

                                                {option.label}
                                            </label>
                                        ))}
                                    </div>
                                </section>

                                {filterColumns[0]?.map(renderFilterGroup)}
                            </div>

                            <div className="min-w-0 space-y-3 border-t border-gray-100 pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                                {filterColumns[1]?.map(renderFilterGroup)}
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between border-t border-gray-100 bg-white px-4 py-2.5">
                        <button
                            type="button"
                            onClick={onReset}
                            className="text-[11px] text-gray-500 underline underline-offset-2 transition hover:text-gray-700"
                        >
                            {resetLabel}
                        </button>

                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => setShowFilter(false)}
                        >
                            {applyLabel}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
