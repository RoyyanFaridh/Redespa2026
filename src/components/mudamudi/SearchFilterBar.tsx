"use client";

import {
  SearchFilterBar,
  type SearchFilterGroup,
  type SearchFilterSortOption,
} from "../common";
import {
  KELAS_OPTIONS,
  KELOMPOK_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
} from "../../backend/mudamudi/constants";
import type { SortConfig, SortKey } from "../../backend/mudamudi/types";

type Props = {
  search: string;
  setSearch: (value: string) => void;

  filterKelompok: string[];
  setFilterKelompok: (values: string[]) => void;

  filterJenisKelamin: string[];
  setFilterJenisKelamin: (values: string[]) => void;

  filterKelas: string[];
  setFilterKelas: (values: string[]) => void;

  hasActiveFilters: boolean;
  sortConfig: NonNullable<SortConfig>;
  setSortConfig: (config: NonNullable<SortConfig>) => void;

  onReset: () => void;
};

const SORT_OPTIONS: SearchFilterSortOption<SortKey>[] = [
  { label: "Terbaru", key: "created_at", direction: "desc" },
  { label: "Nama A - Z", key: "nama", direction: "asc" },
  { label: "Nama Z - A", key: "nama", direction: "desc" },
];

export default function MudamudiSearchFilterBar({
  search,
  setSearch,
  filterKelompok,
  setFilterKelompok,
  filterJenisKelamin,
  setFilterJenisKelamin,
  filterKelas,
  setFilterKelas,
  hasActiveFilters,
  sortConfig,
  setSortConfig,
  onReset,
}: Props) {
  const filterColumns: SearchFilterGroup[][] = [
    [
      {
        id: "kelompok",
        label: "Kelompok",
        options: KELOMPOK_OPTIONS,
        value: filterKelompok,
        onChange: setFilterKelompok,
      },
    ],
    [
      {
        id: "jenis-kelamin",
        label: "Jenis Kelamin",
        options: JENIS_KELAMIN_OPTIONS,
        value: filterJenisKelamin,
        onChange: setFilterJenisKelamin,
      },
      {
        id: "kelas",
        label: "Kelas",
        options: KELAS_OPTIONS,
        value: filterKelas,
        onChange: setFilterKelas,
      },
    ],
  ];

  return (
    <SearchFilterBar
      search={search}
      setSearch={setSearch}
      searchPlaceholder="Cari nama Muda-Mudi..."
      inputSize="md"
      sortOptions={SORT_OPTIONS}
      sortConfig={sortConfig}
      setSortConfig={setSortConfig}
      filterColumns={filterColumns}
      hasActiveFilters={hasActiveFilters}
      onReset={onReset}
      title="Filter Data Muda-Mudi"
      description="Pilih satu atau beberapa kriteria filter"
      sortTitle="Urutkan"
      activeLabel="Filter aktif:"
      resetLabel="Reset Semua"
      applyLabel="Selesai"
    />
  );
}