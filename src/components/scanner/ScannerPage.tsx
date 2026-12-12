
"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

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

const MUDA_MUDI_QR_PREFIXES = [
  "SIKEMA:MUDA_MUDI:",
  "KMM_PANDAK:MUDA_MUDI:",
];

const JAMAAH_QR_PREFIXES = [
  "SIKEMA:JAMAAH:",
  "KMM_PANDAK:JAMAAH:",
];

const QR_PREFIXES = [
  ...MUDA_MUDI_QR_PREFIXES,
  ...JAMAAH_QR_PREFIXES,
];

const QR_KEY_TIMEOUT_MS = 150;
const MAX_QR_LENGTH = 150;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isEditableElement(
  element: Element | null,
): element is HTMLInputElement | HTMLTextAreaElement {
  if (!element) return false;

  if (element instanceof HTMLInputElement) {
    return ![
      "button",
      "checkbox",
      "radio",
      "submit",
      "reset",
      "file",
      "hidden",
    ].includes(element.type);
  }

  return element instanceof HTMLTextAreaElement;
}

function insertTextIntoActiveElement(text: string) {
  const activeElement = document.activeElement;

  if (isEditableElement(activeElement)) {
    const start = activeElement.selectionStart ?? activeElement.value.length;
    const end = activeElement.selectionEnd ?? start;

    const nextValue =
      activeElement.value.slice(0, start) +
      text +
      activeElement.value.slice(end);

    const prototype =
      activeElement instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;

    const valueSetter = Object.getOwnPropertyDescriptor(
      prototype,
      "value",
    )?.set;

    valueSetter?.call(activeElement, nextValue);

    activeElement.setSelectionRange(
      start + text.length,
      start + text.length,
    );

    activeElement.dispatchEvent(
      new Event("input", { bubbles: true }),
    );

    return;
  }

  if (
    activeElement instanceof HTMLElement &&
    activeElement.isContentEditable
  ) {
    document.execCommand("insertText", false, text);
  }
}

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

  const handleScan = useCallback(
    async (
      qr: string,
      source: "Cashow" | "Kamera",
    ): Promise<void> => {
      const success = await processQR(qr, source);

      if (success) {
        setRefreshToken((current) => current + 1);
      }
    },
    [processQR],
  );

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

  // Global listener untuk scanner Cashow USB HID.
  useEffect(() => {
    if (scanMethod !== "cashow" || !kegiatan) return;

    let buffer = "";
    let isQRPayload = false;

    let timeout: ReturnType<typeof setTimeout> | null = null;

    const clearBuffer = () => {
      buffer = "";
      isQRPayload = false;

      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
    };

    const flushAsManualInput = () => {
      if (buffer && !isQRPayload) {
        insertTextIntoActiveElement(buffer);
      }

      clearBuffer();
    };

    const scheduleTimeout = () => {
      if (timeout) clearTimeout(timeout);

      timeout = setTimeout(() => {
        if (!isQRPayload) {
          flushAsManualInput();
        } else {
          clearBuffer();
        }
      }, QR_KEY_TIMEOUT_MS);
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      if (event.key === "Enter") {
        if (!isQRPayload) {
          if (buffer) {
            event.preventDefault();
            flushAsManualInput();
          }
          return;
        }

        event.preventDefault();
        event.stopPropagation();

        const payload = buffer;
        clearBuffer();

        const matchedPrefix = QR_PREFIXES.find((prefix) =>
          payload.startsWith(prefix),
        );

        if (!matchedPrefix) return;

        const qrId = payload.slice(matchedPrefix.length);

        if (!UUID_REGEX.test(qrId)) return;

        void handleScan(payload, "Cashow");
        return;
      }

      if (event.key.length !== 1) return;

      const character = event.key;
      const nextBuffer = buffer + character;

      if (isQRPayload) {
        event.preventDefault();
        event.stopPropagation();

        if (nextBuffer.length > MAX_QR_LENGTH) {
          clearBuffer();
          return;
        }

        buffer = nextBuffer;
        scheduleTimeout();
        return;
      }

      const isPossiblePrefix = QR_PREFIXES.some((prefix) =>
        prefix.startsWith(nextBuffer),
      );

      if (isPossiblePrefix) {
        event.preventDefault();
        event.stopPropagation();

        buffer = nextBuffer;

        if (QR_PREFIXES.includes(buffer)) {
          isQRPayload = true;
        }

        scheduleTimeout();
        return;
      }

      if (buffer) {
        event.preventDefault();
        event.stopPropagation();

        const manualText = buffer + character;
        clearBuffer();

        insertTextIntoActiveElement(manualText);
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleGlobalKeyDown, true);

      if (timeout) clearTimeout(timeout);
    };
  }, [scanMethod, kegiatan, handleScan]);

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
      <div className="flex min-h-0 flex-col lg:h-[calc(100dvh-5.5rem)] lg:overflow-hidden">
        {/* Header halaman */}
        <header className="shrink-0 pb-2">
          <PageHeader
            eyebrow="GENARA"
            title="Scanner Presensi"
            description="Kelola pemindaian dan pantau kehadiran peserta kegiatan secara langsung."
          />
        </header>

        {/* Informasi kegiatan */}
        <section className="shrink-0 overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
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

        {/* Area utama scanner dan monitoring */}
        <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)] lg:gap-5">
          {/* Panel scanner */}
          <section className="flex min-h-0 min-w-0 flex-col gap-3">
            {/* Pilihan metode */}
            <section className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5EAE6] bg-white p-2 shadow-xs">
              <div className="flex w-full items-center gap-1.5 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setScanMethod("cashow")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-medium transition sm:flex-initial ${scanMethod === "cashow"
                      ? "border border-[#65B98A]/40 bg-[#E6F2EA] text-[#287A50]"
                      : "text-[#78827C] hover:bg-[#F5F7F5] hover:text-[#202824]"
                    }`}
                >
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
                  <span>Scanner Kamera</span>
                </button>
              </div>

              <span className="hidden px-2 text-[10px] text-[#78827C] sm:inline-block">
                {scanMethod === "cashow"
                  ? "Pemindaian otomatis melalui USB"
                  : "Menggunakan kamera perangkat"}
              </span>
            </section>

            {/* Konten scanner mengisi ruang yang tersedia */}
            <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden [&>div]:flex [&>div]:h-full [&>div]:flex-col [&>div>section:first-child]:flex-1 [&>div>section:first-child]:flex [&>div>section:first-child]:flex-col [&>div>section:first-child>div:last-child]:flex-1 [&>div>section:first-child>div:last-child]:flex [&>div>section:first-child>div:last-child]:flex-col [&>div>section:first-child>div:last-child>div:first-child]:flex-1">
              {scanMethod === "cashow" ? (
                <ScannerTools
                  status={status}
                  notification={notification}
                  isProcessing={isProcessing}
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
            </div>
          </section>

          {/* Panel monitoring */}
          <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
            <div className="shrink-0 border-b border-[#E5EAE6] bg-[#F5F7F5] px-3.5 py-3 sm:px-4">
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

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <MonitoringPage
                kegiatan={monitoringKegiatan}
                embedded
                initialKegiatanId={kegiatanId}
                refreshToken={refreshToken}
              />
            </div>
          </section>
        </div>
      </div>
    </PageContainer>
  );
}
