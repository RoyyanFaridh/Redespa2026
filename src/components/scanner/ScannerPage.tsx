
"use client";

import React, { useEffect, useState } from "react";

import { getKegiatanById } from "../../backend/presensi/public";
import type { Kegiatan as MonitoringKegiatan } from "../../backend/kegiatan/types";
import { formatRentangTanggal } from "../../backend/kegiatan/format";

import { PageContainer, PageHeader, Button } from "../common";

import { useScannerEngine } from "./useScannerEngine";
import ScannerTools from "./ScannerTools";
import ScannerManual from "./ScannerManual";

import MonitoringPage from "../presensi/monitoring/MonitoringPage";

type Props = {
  kegiatanId: number;
};

type Kegiatan = NonNullable<Awaited<ReturnType<typeof getKegiatanById>>>;

export default function ScannerPage({ kegiatanId }: Props) {
  const [scanMethod, setScanMethod] = useState<"cashow" | "camera">("cashow");

  const [kegiatan, setKegiatan] = useState<Kegiatan | null>(null);
  const [isLoadingKegiatan, setIsLoadingKegiatan] = useState(true);
  const [kegiatanError, setKegiatanError] = useState<string | null>(null);

  const [refreshToken, setRefreshToken] = useState(0);

  const {
    status,
    notification,
    isProcessing,
    soundEnabled,
    enableSound,
    disableSound,
    debugLogs,
    debugPayload,
    debugStage,
    clearDebugLogs,
    processQR,
  } = useScannerEngine(kegiatanId);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setIsLoadingKegiatan(true);
      setKegiatanError(null);

      try {
        const data = await getKegiatanById(kegiatanId);

        if (!isMounted) return;

        if (!data) {
          setKegiatan(null);
          setKegiatanError("Kegiatan tidak ditemukan atau belum aktif.");
        } else {
          setKegiatan(data);
        }
      } catch (err) {
        if (!isMounted) return;

        setKegiatanError(
          err instanceof Error
            ? err.message
            : "Gagal memuat informasi kegiatan.",
        );
      } finally {
        if (isMounted) {
          setIsLoadingKegiatan(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [kegiatanId]);

  const handleScan = async (
    qr: string,
    source: "Cashow" | "Kamera",
  ): Promise<void> => {
    const success = await processQR(qr, source);

    if (success) {
      setRefreshToken((current) => current + 1);
    }
  };

  if (isLoadingKegiatan) {
    return (
      <PageContainer maxWidth="9xl">
        <header className="pb-1">
          <PageHeader
            eyebrow="GENARA"
            title="Scanner Presensi"
            description="Kelola pemindaian QR Code peserta kegiatan secara langsung."
          />
        </header>

        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E5EAE6] bg-white p-8 shadow-xs">
          <div className="flex flex-col items-center gap-2.5 text-center">
            <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#E5EAE6] border-t-[#287A50]" />
            <p className="text-[11px] text-[#78827C]">
              Memuat data kegiatan...
            </p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (kegiatanError || !kegiatan) {
    return (
      <PageContainer maxWidth="9xl">
        <header className="pb-1">
          <PageHeader
            eyebrow="GENARA"
            title="Scanner Presensi"
            description="Kelola pemindaian QR Code peserta kegiatan secara langsung."
          />
        </header>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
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
                  d="M12 9v4m0 4h.01M10.3 3.86 2.82 17a2 2 0 0 0 1.74 3h14.88a2 2 0 0 0 1.74-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
                />
              </svg>
            </div>

            <div>
              <h2 className="text-xs font-medium text-[#202824]">
                Kegiatan Tidak Dapat Diakses
              </h2>

              <p className="mt-0.5 text-[11px] text-[#78827C]">
                {kegiatanError ?? "Kegiatan tidak valid atau telah dihapus."}
              </p>

              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.history.back()}
                >
                  Kembali
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    );
  }

  const jenisPesertaLabel =
    kegiatan.jenis_peserta === "jamaah" ? "Jamaah" : "Muda-Mudi";

  const monitoringKegiatan = [
    kegiatan as unknown as MonitoringKegiatan,
  ];

  return (
    <PageContainer maxWidth="9xl">
      <header className="pb-1">
        <PageHeader
          eyebrow="GENARA"
          title="Scanner Presensi"
          description="Kelola pemindaian dan pantau kehadiran peserta kegiatan secara langsung."
        />
      </header>

      {/* Informasi kegiatan */}
      <section className="overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5EAE6] bg-[#F5F7F5] px-3.5 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#287A50]" />
            <h2 className="truncate text-xs font-medium text-[#202824]">
              {kegiatan.nama}
            </h2>
          </div>

          <span className="inline-flex rounded-md border border-[#65B98A]/30 bg-[#E6F2EA] px-2 py-0.5 text-[10px] font-medium text-[#287A50]">
            Sasaran {jenisPesertaLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 p-3 text-[10px] sm:grid-cols-4 sm:px-4 sm:text-[11px]">
          <div className="min-w-0">
            <span className="text-[9px] uppercase text-[#78827C]">
              Tanggal
            </span>
            <p className="truncate font-medium text-[#202824]">
              {formatRentangTanggal(
                kegiatan.tanggal_mulai,
                kegiatan.tanggal_selesai,
              )}
            </p>
          </div>

          <div className="min-w-0">
            <span className="text-[9px] uppercase text-[#78827C]">
              Jam
            </span>
            <p className="font-medium text-[#202824]">
              {kegiatan.jam_mulai?.slice(0, 5) ?? "-"} –{" "}
              {kegiatan.jam_selesai?.slice(0, 5) ?? "-"} WIB
            </p>
          </div>

          <div className="min-w-0">
            <span className="text-[9px] uppercase text-[#78827C]">
              Lokasi
            </span>
            <p className="truncate font-medium text-[#202824]">
              {kegiatan.lokasi?.trim() || "Masjid / Balai"}
            </p>
          </div>

          <div className="min-w-0">
            <span className="text-[9px] uppercase text-[#78827C]">
              Gender
            </span>
            <p className="truncate font-medium text-[#202824]">
              {kegiatan.jenis_kelamin || "Semua Peserta"}
            </p>
          </div>
        </div>
      </section>

      {/* Scanner dan monitoring */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)] lg:gap-5"> {/* Panel scanner */}
        <section className="flex min-w-0 flex-col gap-3">
          {/* Pilihan metode pemindaian */}
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5EAE6] bg-white p-2 shadow-xs">
            <div className="flex w-full items-center gap-1.5 sm:w-auto">
              <button
                type="button"
                onClick={() => setScanMethod("cashow")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-medium transition sm:flex-initial ${scanMethod === "cashow"
                  ? "border border-[#65B98A]/40 bg-[#E6F2EA] text-[#287A50]"
                  : "text-[#78827C] hover:bg-[#F5F7F5] hover:text-[#202824]"
                  }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7V5a1 1 0 0 1 1-1h2m10 0h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2m-10 0H5a1 1 0 0 1-1-1v-2"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM14 14h2v2h-2z"
                  />
                </svg>
                <span>Scanner Alat</span>
              </button>

              <button
                type="button"
                onClick={() => setScanMethod("camera")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-medium transition sm:flex-initial ${scanMethod === "camera"
                  ? "border border-[#65B98A]/40 bg-[#E6F2EA] text-[#287A50]"
                  : "text-[#78827C] hover:bg-[#F5F7F5] hover:text-[#202824]"
                  }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
                  />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <span>Scanner Kamera</span>
              </button>
            </div>

            <span className="hidden px-2 text-[10px] text-[#78827C] sm:inline-block">
              {scanMethod === "cashow"
                ? "Pemindaian beruntun melalui USB"
                : "Menggunakan kamera perangkat"}
            </span>
          </section>

          {/* Konten scanner */}
          {scanMethod === "cashow" ? (
            <ScannerTools
              status={status}
              notification={notification}
              isProcessing={isProcessing}
              onScan={(qr) => handleScan(qr, "Cashow")}
              debugLogs={debugLogs}
              debugPayload={debugPayload}
              debugStage={debugStage}
              onClearLogs={clearDebugLogs}
            />
          ) : (
            <ScannerManual
              status={status}
              notification={notification}
              isProcessing={isProcessing}
              onScan={(qr) => handleScan(qr, "Kamera")}
              soundEnabled={soundEnabled}
              onToggleSound={() =>
                soundEnabled ? disableSound() : enableSound()
              }
            />
          )}
        </section>

        {/* Panel monitoring */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs lg:sticky lg:top-4">
          <div className="border-b border-[#E5EAE6] bg-[#F5F7F5] px-3.5 py-3 sm:px-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-[#202824]">
                  Monitoring Presensi
                </h2>
                <p className="mt-0.5 text-[10px] text-[#78827C]">
                  Cari dan pantau kehadiran peserta secara langsung.
                </p>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#65B98A]/30 bg-[#E6F2EA] px-2 py-1 text-[9px] font-medium text-[#287A50]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#287A50]" />
                Monitoring
              </span>
            </div>
          </div>

          <div className="min-w-0 lg:max-h-[calc(100vh-13rem)] lg:overflow-y-auto lg:overscroll-contain">
            <MonitoringPage
              kegiatan={monitoringKegiatan}
              embedded
              initialKegiatanId={kegiatanId}
              refreshToken={refreshToken}
            />
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
