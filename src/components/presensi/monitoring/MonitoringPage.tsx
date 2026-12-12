
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getMonitoringPresensi,
  updatePresensiStatus,
} from "../../../backend/presensi/actions";

import { Kegiatan } from "../../../backend/kegiatan/types";

import {
  MonitoringPeserta,
  MonitoringPresensi,
  PresensiStatus,
} from "../../../backend/presensi/types";

import MonitoringKegiatanSelector from "./MonitoringKegiatanSelector";
import MonitoringSummary from "./MonitoringSummary";
import MonitoringFilters from "./MonitoringFilters";
import MonitoringTable from "./MonitoringTable";
import MonitoringDetailModal from "./MonitoringDetailModal";
import MonitoringEditModal from "./MonitoringEditModal";
import BeritaAcaraModal from "./BeritaAcaraModal";
import { PageHeader, Button } from "../../common";

type Props = {
  kegiatan: Kegiatan[];
  embedded?: boolean;
  initialKegiatanId?: number;
  refreshToken?: number;
};

type MonitoringResult =
  | {
    data: MonitoringPresensi | null;
    error: string;
  }
  | {
    data: MonitoringPresensi;
    error?: never;
  };

const STATUS_OPTIONS = [
  "Hadir",
  "Terlambat",
  "Izin",
  "Sakit",
  "Alpa",
  "Belum Hadir",
];

function getPesertaStatus(peserta: MonitoringPeserta): string {
  if (!peserta.status) return "Belum Hadir";

  const normalizedStatus = String(peserta.status)
    .trim()
    .toLocaleLowerCase("id");

  const statusMap: Record<string, string> = {
    hadir: "Hadir",
    terlambat: "Terlambat",
    izin: "Izin",
    sakit: "Sakit",
    alpa: "Alpa",
    "belum hadir": "Belum Hadir",
  };

  return statusMap[normalizedStatus] ?? String(peserta.status);
}

function getUniqueSortedValues(
  values: Array<string | null | undefined>,
): string[] {
  return [
    ...new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort((a, b) => a.localeCompare(b, "id"));
}

function calculateTotals(peserta: MonitoringPeserta[]) {
  const totals = {
    totalHadir: 0,
    totalTerlambat: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    totalBelumHadir: 0,
  };

  for (const item of peserta) {
    switch (String(item.status ?? "").trim().toLowerCase()) {
      case "hadir":
        totals.totalHadir++;
        break;
      case "terlambat":
        totals.totalTerlambat++;
        break;
      case "izin":
        totals.totalIzin++;
        break;
      case "sakit":
        totals.totalSakit++;
        break;
      case "alpa":
        totals.totalAlpa++;
        break;
      default:
        totals.totalBelumHadir++;
        break;
    }
  }

  return totals;
}

export default function MonitoringPage({
  kegiatan,
  embedded = false,
  initialKegiatanId,
  refreshToken = 0,
}: Props) {
  const [selectedKegiatanId, setSelectedKegiatanId] = useState<number | null>(
    initialKegiatanId ?? null,
  );

  const [data, setData] = useState<MonitoringPresensi | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedKelompok, setSelectedKelompok] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);

  const [showBeritaAcara, setShowBeritaAcara] = useState(false);

  const [detailPeserta, setDetailPeserta] =
    useState<MonitoringPeserta | null>(null);

  const [editPeserta, setEditPeserta] =
    useState<MonitoringPeserta | null>(null);

  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const requestIdRef = useRef(0);

  const resetFilters = useCallback(() => {
    setSearch("");
    setSelectedKelompok([]);
    setSelectedKelas([]);
    setSelectedStatus([]);
  }, []);

  const loadMonitoring = useCallback(async (kegiatanId: number) => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");

    try {
      const result = (await getMonitoringPresensi(
        kegiatanId,
      )) as MonitoringResult;

      if (requestId !== requestIdRef.current) return;

      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }

      if (!result.data) {
        setError("Data monitoring tidak ditemukan.");
        return;
      }

      setData(result.data);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      console.error("Gagal memuat monitoring:", err);
      setError("Terjadi kesalahan saat memuat data monitoring.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Memuat kegiatan awal.
  useEffect(() => {
    if (initialKegiatanId == null) return;

    setSelectedKegiatanId(initialKegiatanId);
    setData(null);
    setError("");
    setShowBeritaAcara(false);

    resetFilters();

    setDetailPeserta(null);
    setEditPeserta(null);
    setEditError("");

    void loadMonitoring(initialKegiatanId);

    return () => {
      requestIdRef.current += 1;
    };
  }, [initialKegiatanId, loadMonitoring, resetFilters]);

  // Memuat ulang data setelah presensi berhasil diproses.
  useEffect(() => {
    if (refreshToken <= 0) return;

    const targetKegiatanId =
      initialKegiatanId ?? selectedKegiatanId;

    if (targetKegiatanId === null) return;

    void loadMonitoring(targetKegiatanId);
  }, [
    refreshToken,
    initialKegiatanId,
    selectedKegiatanId,
    loadMonitoring,
  ]);

  function handleSelectKegiatan(kegiatanId: number) {
    if (kegiatanId === selectedKegiatanId && data) return;

    requestIdRef.current += 1;

    setSelectedKegiatanId(kegiatanId);
    setData(null);
    setError("");
    setShowBeritaAcara(false);

    resetFilters();

    setDetailPeserta(null);
    setEditPeserta(null);
    setEditError("");

    void loadMonitoring(kegiatanId);
  }

  function handleOpenDetail(peserta: MonitoringPeserta) {
    setDetailPeserta(peserta);
  }

  function handleOpenEdit(peserta: MonitoringPeserta) {
    setEditError("");
    setEditPeserta(peserta);
  }

  function handleCloseEdit() {
    if (editLoading) return;

    setEditPeserta(null);
    setEditError("");
  }

  async function handleSaveStatus(
    status: PresensiStatus,
    keterangan: string,
  ) {
    if (!editPeserta || selectedKegiatanId === null || editLoading) return;

    const pesertaId =
      editPeserta.peserta_id ?? editPeserta.mudamudi_id ?? 0;

    const kegiatanId = selectedKegiatanId;

    setEditLoading(true);
    setEditError("");

    try {
      const result = await updatePresensiStatus({
        presensiId: editPeserta.presensi_id,
        kegiatanId,
        pesertaId,
        mudamudiId: pesertaId,
        status,
        keterangan,
      });

      if (!result.success) {
        setEditError(
          "error" in result
            ? result.error || "Data presensi gagal diperbarui."
            : "Data presensi gagal diperbarui.",
        );
        return;
      }

      if (!result.data) {
        setEditError("Hasil pembaruan data presensi tidak tersedia.");
        return;
      }

      const updated = result.data;

      setData((current) => {
        if (!current) return current;

        const peserta = current.peserta.map((item) => {
          const currentId = item.peserta_id ?? item.mudamudi_id;

          return (
            currentId === updated.pesertaId ||
            currentId === updated.mudamudiId
          )
            ? {
              ...item,
              presensi_id: updated.presensiId,
              status: updated.status,
              waktu_checkin: updated.waktuCheckin,
              metode: updated.metode,
              keterangan: updated.keterangan,
            }
            : item;
        });

        return {
          ...current,
          peserta,
          totalPeserta: peserta.length,
          ...calculateTotals(peserta),
        };
      });

      setEditPeserta(null);
      setEditError("");
    } catch (err) {
      console.error("Gagal memperbarui status presensi:", err);
      setEditError("Terjadi kesalahan saat memperbarui data presensi.");
    } finally {
      setEditLoading(false);
    }
  }

  // Pilihan kelompok.
  const kelompokOptions = useMemo(() => {
    if (!data) return [];

    return getUniqueSortedValues(
      data.peserta.map((peserta) => peserta.kelompok),
    );
  }, [data]);

  // Pilihan kelas.
  const kelasOptions = useMemo(() => {
    if (!data) return [];

    return getUniqueSortedValues(
      data.peserta.flatMap((peserta) => peserta.kelas ?? []),
    );
  }, [data]);

  // Pencarian dan filter peserta.
  const filteredPeserta = useMemo(() => {
    if (!data) return [];

    const keyword = search.trim().toLocaleLowerCase("id");

    return data.peserta.filter((peserta) => {
      const cocokPencarian =
        !keyword ||
        peserta.nama.toLocaleLowerCase("id").includes(keyword);

      const cocokKelompok =
        selectedKelompok.length === 0 ||
        selectedKelompok.includes(peserta.kelompok);

      const cocokKelas =
        selectedKelas.length === 0 ||
        (peserta.kelas ?? []).some((kelas) =>
          selectedKelas.includes(kelas),
        );

      const cocokStatus =
        selectedStatus.length === 0 ||
        selectedStatus.includes(getPesertaStatus(peserta));

      return (
        cocokPencarian &&
        cocokKelompok &&
        cocokKelas &&
        cocokStatus
      );
    });
  }, [
    data,
    search,
    selectedKelompok,
    selectedKelas,
    selectedStatus,
  ]);

  const selectedKegiatan = useMemo(() => {
    return (
      kegiatan.find((item) => item.id === selectedKegiatanId) ?? null
    );
  }, [kegiatan, selectedKegiatanId]);

  const canDownloadBeritaAcara =
    Boolean(data) &&
    !loading &&
    !error &&
    Boolean(selectedKegiatan);

  // MODE EMBEDDED: PANEL MONITORING SCANNER.
  if (embedded) {
    return (
      <div className="w-full min-w-0">
        {/* Loading awal */}
        {loading && !data && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-2">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#E5EAE6] border-t-[#287A50]" />
            <p className="text-[11px] text-[#78827C]">
              Memuat peserta...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-3">
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-3">
              <p className="text-xs font-medium text-red-700">
                {error}
              </p>

              {initialKegiatanId != null && (
                <button
                  type="button"
                  onClick={() => void loadMonitoring(initialKegiatanId)}
                  className="mt-2 rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-medium text-white transition hover:bg-red-700"
                >
                  Coba Lagi
                </button>
              )}
            </div>
          </div>
        )}

        {data && (
          <>
            {/* Indikator pembaruan */}
            {loading && (
              <div className="flex items-center gap-2 border-b border-[#E5EAE6] bg-[#F5F7F5] px-3 py-2">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#E5EAE6] border-t-[#287A50]" />
                <p className="text-[10px] text-[#78827C]">
                  Memperbarui data...
                </p>
              </div>
            )}

            {/* Search dan filter */}
            <div className="border-b border-[#E5EAE6] bg-white p-3">
              <MonitoringFilters
                search={search}
                onSearchChange={setSearch}
                selectedKelompok={selectedKelompok}
                onKelompokChange={setSelectedKelompok}
                kelompokOptions={kelompokOptions}
                selectedKelas={selectedKelas}
                onKelasChange={setSelectedKelas}
                kelasOptions={kelasOptions}
                selectedStatus={selectedStatus}
                onStatusChange={setSelectedStatus}
                statusOptions={STATUS_OPTIONS}
                onReset={resetFilters}
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[10px] text-[#78827C]">
                  Menampilkan{" "}
                  <span className="font-semibold text-[#202824]">
                    {filteredPeserta.length}
                  </span>{" "}
                  dari {data.totalPeserta} peserta
                </p>

                {(search ||
                  selectedKelompok.length > 0 ||
                  selectedKelas.length > 0 ||
                  selectedStatus.length > 0) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="shrink-0 text-[10px] font-medium text-[#287A50] transition hover:text-[#1D603D]"
                    >
                      Reset filter
                    </button>
                  )}
              </div>
            </div>

            {/* Tabel peserta ringkas */}
            {filteredPeserta.length > 0 ? (
              <MonitoringTable
                peserta={filteredPeserta}
                onDetail={() => { }}
                onEdit={handleOpenEdit}
                compact
              />
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[#202824]">
                  Peserta tidak ditemukan
                </p>
                <p className="mt-1 text-xs text-[#78827C]">
                  Tidak ada peserta yang sesuai dengan pencarian atau filter.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-xl border border-[#E5EAE6] px-3 py-2 text-xs font-medium text-[#202824] transition hover:bg-[#F0F4F1]"
                >
                  Reset Pencarian dan Filter
                </button>
              </div>
            )}
          </>
        )}

        {/* Modal edit */}
        <MonitoringEditModal
          peserta={editPeserta}
          loading={editLoading}
          error={editError}
          onClose={handleCloseEdit}
          onSave={handleSaveStatus}
        />
      </div>
    );
  }

  // MODE HALAMAN MONITORING UTAMA.
  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="mb-2">
        <PageHeader
          eyebrow="Presensi"
          title="Monitoring Presensi"
          description="Pantau dan kelola kehadiran peserta berdasarkan kegiatan."
        />
      </div>

      <MonitoringKegiatanSelector
        kegiatan={kegiatan}
        selectedKegiatanId={selectedKegiatanId}
        onSelect={handleSelectKegiatan}
      />

      {loading && !data && (
        <div className="rounded-2xl border border-[#E5EAE6] bg-white p-6 text-center shadow-xs">
          <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-[#E5EAE6] border-t-[#287A50]" />
          <p className="mt-3 text-xs text-[#78827C]">
            Memuat data monitoring...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-xs font-medium text-red-700">{error}</p>

          {selectedKegiatanId !== null && (
            <button
              type="button"
              onClick={() => void loadMonitoring(selectedKegiatanId)}
              className="mt-2 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
            >
              Coba Lagi
            </button>
          )}
        </div>
      )}

      {!loading && !error && !data && kegiatan.length > 0 && (
        <div className="rounded-2xl border border-dashed border-[#E5EAE6] bg-white px-4 py-8 text-center shadow-xs">
          <p className="text-xs font-medium text-[#202824]">
            Pilih kegiatan untuk melihat monitoring.
          </p>
          <p className="mt-1 text-[11px] text-[#78827C]">
            Data presensi akan ditampilkan setelah kegiatan dipilih.
          </p>
        </div>
      )}

      {!loading && !error && kegiatan.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#E5EAE6] bg-white px-4 py-8 text-center shadow-xs">
          <p className="text-xs font-medium text-[#202824]">
            Belum ada kegiatan yang tersedia.
          </p>
          <p className="mt-1 text-[11px] text-[#78827C]">
            Tambahkan kegiatan terlebih dahulu untuk melakukan monitoring
            presensi.
          </p>
        </div>
      )}

      {data && (
        <>
          <MonitoringSummary
            totalPeserta={data.totalPeserta}
            totalHadir={data.totalHadir}
            totalTerlambat={data.totalTerlambat}
            totalIzin={data.totalIzin}
            totalSakit={data.totalSakit}
            totalAlpa={data.totalAlpa}
            totalBelumHadir={data.totalBelumHadir}
          />

          {data.totalAlpa > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-xs font-medium text-red-800">
                Terdapat {data.totalAlpa} peserta dengan status Alpa.
              </p>
              <p className="mt-0.5 text-[11px] text-red-700">
                Status Alpa dapat diberikan secara manual oleh admin atau
                secara otomatis oleh sistem setelah kegiatan berakhir
                apabila peserta belum melakukan presensi.
              </p>
            </div>
          )}

          <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
            <div className="flex min-w-0 flex-col gap-3 border-b border-[#E5EAE6] p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
              <div className="min-w-0 flex-1">
                <MonitoringFilters
                  search={search}
                  onSearchChange={setSearch}
                  selectedKelompok={selectedKelompok}
                  onKelompokChange={setSelectedKelompok}
                  kelompokOptions={kelompokOptions}
                  selectedKelas={selectedKelas}
                  onKelasChange={setSelectedKelas}
                  kelasOptions={kelasOptions}
                  selectedStatus={selectedStatus}
                  onStatusChange={setSelectedStatus}
                  statusOptions={STATUS_OPTIONS}
                  onReset={resetFilters}
                />
              </div>

              {canDownloadBeritaAcara && (
                <Button
                  variant="primary"
                  onClick={() => setShowBeritaAcara(true)}
                  aria-label="Unduh Berita Acara"
                  title="Unduh Berita Acara (.docx)"
                  leftIcon={
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"
                      />
                    </svg>
                  }
                >
                  <span className="hidden sm:inline">
                    Unduh Berita Acara
                  </span>
                </Button>
              )}
            </div>

            {filteredPeserta.length > 0 ? (
              <MonitoringTable
                peserta={filteredPeserta}
                onDetail={handleOpenDetail}
                onEdit={handleOpenEdit}
              />
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[#202824]">
                  Peserta tidak ditemukan
                </p>
                <p className="mt-1 text-xs text-[#78827C]">
                  Tidak ada peserta yang sesuai dengan pencarian atau
                  filter yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-xl border border-[#E5EAE6] px-3 py-2 text-xs font-medium text-[#202824] transition hover:bg-[#F0F4F1]"
                >
                  Reset Pencarian dan Filter
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <MonitoringDetailModal
        peserta={detailPeserta}
        onClose={() => setDetailPeserta(null)}
      />

      <MonitoringEditModal
        peserta={editPeserta}
        loading={editLoading}
        error={editError}
        onClose={handleCloseEdit}
        onSave={handleSaveStatus}
      />

      {showBeritaAcara && selectedKegiatan && (
        <BeritaAcaraModal
          kegiatan={selectedKegiatan}
          monitoringData={data}
          onClose={() => setShowBeritaAcara(false)}
        />
      )}
    </div>
  );
}
