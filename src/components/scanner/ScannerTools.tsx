
"use client";

import React, { useState } from "react";

import type {
  ScannerStatus,
  ScannerNotification,
  DebugEntry,
} from "./types";

import ScannerStatusIndicator from "./ScannerStatusIndicator";
import ScannerResultBanner from "./ScannerResultBanner";

type Props = {
  status: ScannerStatus;
  notification: ScannerNotification | null;
  isProcessing: boolean;
  debugLogs: DebugEntry[];
  debugPayload: string;
  debugStage: string;
  onClearLogs: () => void;
};

export default function ScannerTools({
  status,
  notification,
  isProcessing,
  debugLogs,
  debugPayload,
  debugStage,
  onClearLogs,
}: Props) {
  const [debugExpanded, setDebugExpanded] = useState(false);
  const [showPayload, setShowPayload] = useState(false);

  const handleCopyDiagnostics = async () => {
    const text = [
      "=== DIAGNOSTIK SCANNER CASHOW HC-P10 ===",
      `Status: ${status}`,
      `Tahap: ${debugStage}`,
      `Mode: Global Keyboard Listener`,
      `Payload terakhir: ${debugPayload || "-"}`,
      "",
      ...debugLogs.map(
        (log) => `[${log.time}] [${log.level}] ${log.message}`,
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      alert("Informasi diagnostik berhasil disalin ke clipboard.");
    } catch {
      alert("Gagal menyalin log diagnostik.");
    }
  };

  return (
    <div className="space-y-3.5">
      <section className="overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5EAE6] bg-[#F5F7F5] px-3.5 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EA] text-[#287A50]">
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
            </div>

            <div>
              <h2 className="text-xs font-medium text-[#202824]">
                Scanner Alat Eksternal (Cashow HC-P10)
              </h2>
              <p className="text-[10px] text-[#78827C]">
                Pemindaian otomatis tanpa perlu fokus pada input scanner.
              </p>
            </div>
          </div>

          <ScannerStatusIndicator status={status} modeLabel="USB HID" />
        </div>

        {notification && (
          <div className="p-3.5 pb-0 sm:p-4 sm:pb-0">
            <ScannerResultBanner notification={notification} />
          </div>
        )}

        <div className="space-y-3 p-3.5 sm:p-4">
          <div className="flex items-center gap-3 rounded-xl border border-[#65B98A]/30 bg-[#E6F2EA] px-3.5 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#287A50]">
              {isProcessing ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#287A50] border-t-transparent" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="h-5 w-5"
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
              )}
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#287A50]">
                {isProcessing ? "Memproses hasil pemindaian..." : "Scanner siap menerima QR"}
              </p>
              <p className="mt-0.5 text-[10px] text-[#59645D]">
                Arahkan Cashow HC-P10 ke QR Code peserta. Hasil scan akan
                dideteksi otomatis meskipun kursor berada di kolom monitoring.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5EAE6] bg-[#F5F7F5] px-3 py-2.5">
            <p className="text-[10px] font-medium text-[#202824]">
              Deteksi format QR
            </p>
            <div className="mt-2 grid gap-1.5 text-[9px] font-mono text-[#59645D] sm:grid-cols-2">
              <span>SIKEMA:MUDA_MUDI:</span>
              <span>KMM_PANDAK:MUDA_MUDI:</span>
              <span>SIKEMA:JAMAAH:</span>
              <span>KMM_PANDAK:JAMAAH:</span>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
        <button
          type="button"
          onClick={() => setDebugExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F7F5]"
        >
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#202824]">
              Diagnostik & Log Scanner
            </span>
            <span className="rounded bg-gray-100 px-1 py-0.5 text-[8px] text-[#78827C]">
              Developer
            </span>
          </div>

          <span className="text-[10px] font-medium text-[#287A50]">
            {debugExpanded ? "Tutup" : "Lihat Detail"}
          </span>
        </button>

        {debugExpanded && (
          <div className="space-y-3 border-t border-[#E5EAE6] bg-[#FAFBF9] p-3 sm:p-4">
            <div className="grid grid-cols-2 gap-2 text-[10px] sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5EAE6] bg-white p-2">
                <span className="text-[8px] uppercase text-[#78827C]">
                  Mode Input
                </span>
                <p className="truncate font-medium text-[#202824]">
                  Global Listener
                </p>
              </div>

              <div className="rounded-lg border border-[#E5EAE6] bg-white p-2">
                <span className="text-[8px] uppercase text-[#78827C]">
                  Tahap
                </span>
                <p className="truncate font-medium text-[#202824]">
                  {debugStage}
                </p>
              </div>

              <div className="rounded-lg border border-[#E5EAE6] bg-white p-2">
                <span className="text-[8px] uppercase text-[#78827C]">
                  Status
                </span>
                <p className="truncate font-medium text-[#202824]">
                  {isProcessing ? "Memproses" : "Siap"}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E5EAE6] bg-white p-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[9px] uppercase text-[#78827C]">
                  Payload Terakhir
                </span>
                <button
                  type="button"
                  onClick={() => setShowPayload((prev) => !prev)}
                  className="text-[9px] text-[#287A50] hover:underline"
                >
                  {showPayload ? "Sensor" : "Buka"}
                </button>
              </div>

              <p className="break-all rounded bg-[#F5F7F5] p-1.5 font-mono text-[9px] text-[#59645D]">
                {showPayload
                  ? debugPayload || "Belum ada payload diterima"
                  : debugPayload
                    ? `${debugPayload.slice(0, 14)}•••• (${debugPayload.length} char)`
                    : "Belum ada payload diterima"}
              </p>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E5EAE6] bg-white">
              <div className="flex items-center justify-between border-b border-[#E5EAE6] bg-[#F5F7F5] px-2.5 py-1.5">
                <span className="text-[9px] uppercase text-[#78827C]">
                  Log Diagnostik ({debugLogs.length}/50)
                </span>
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="text-[9px] text-rose-600 hover:underline"
                >
                  Hapus
                </button>
              </div>

              <div className="max-h-36 space-y-1 overflow-y-auto p-2 font-mono text-[9px]">
                {debugLogs.length === 0 ? (
                  <p className="py-2 text-center font-sans text-gray-400">
                    Belum ada log.
                  </p>
                ) : (
                  debugLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-1.5">
                      <span className="shrink-0 text-gray-400">
                        {log.time}
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${log.level === "SUCCESS"
                            ? "text-emerald-600"
                            : log.level === "WARNING"
                              ? "text-amber-600"
                              : log.level === "ERROR"
                                ? "text-rose-600"
                                : "text-blue-600"
                          }`}
                      >
                        [{log.level}]
                      </span>
                      <span className="break-all text-[#39443D]">
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleCopyDiagnostics()}
                className="rounded-lg bg-[#287A50] px-3 py-1.5 text-[10px] font-medium text-white transition hover:bg-[#206440]"
              >
                Salin Log
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
