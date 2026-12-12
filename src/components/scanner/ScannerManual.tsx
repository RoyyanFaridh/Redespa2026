
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import type { ScannerStatus, ScannerNotification } from "./types";
import ScannerStatusIndicator from "./ScannerStatusIndicator";
import ScannerResultBanner from "./ScannerResultBanner";

const CAMERA_REGION_ID = "redespa-camera-qr-reader";

const FPS = 15;
const MOBILE_QRBOX_SIZE = 220;
const DESKTOP_QRBOX_SIZE = 240;
const DESKTOP_BREAKPOINT = 768;

type Props = {
  status: ScannerStatus;
  notification: ScannerNotification | null;
  isProcessing: boolean;
  onScan: (qrText: string) => Promise<void>;
  soundEnabled: boolean;
  onToggleSound: () => void;
};

export default function ScannerManual({
  status,
  notification,
  isProcessing,
  onScan,
  soundEnabled,
  onToggleSound,
}: Props) {
  const [isStarting, setIsStarting] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const mountedRef = useRef(false);
  const isStartingRef = useRef(false);
  const modeRef = useRef(false);
  const onScanRef = useRef(onScan);
  const restartRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;

    if (!scanner) return;

    scannerRef.current = null;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
    } catch (error) {
      console.warn("[ScannerManual] Error stopping camera:", error);
    }

    try {
      scanner.clear();
    } catch {
      // Scanner may already be cleared.
    }

    if (mountedRef.current) {
      setIsCameraActive(false);
    }
  }, []);

  const startCamera = useCallback(
    async (desktopMode: boolean) => {
      if (!mountedRef.current || isStartingRef.current) return;

      isStartingRef.current = true;
      setIsStarting(true);
      setCameraError(null);

      try {
        await stopCamera();

        if (!mountedRef.current) return;

        const element = document.getElementById(CAMERA_REGION_ID);

        if (!element) {
          throw new Error("Elemen kamera tidak ditemukan di DOM.");
        }

        const boxSize = desktopMode
          ? DESKTOP_QRBOX_SIZE
          : MOBILE_QRBOX_SIZE;

        const scanner = new Html5Qrcode(CAMERA_REGION_ID);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: FPS,

            qrbox: (viewfinderWidth, viewfinderHeight) => {
              const shortestSide = Math.min(
                viewfinderWidth,
                viewfinderHeight,
              );

              const size = Math.min(
                boxSize,
                Math.floor(shortestSide * 0.75),
              );

              return {
                width: size,
                height: size,
              };
            },

            aspectRatio: desktopMode ? 16 / 9 : 1,
          },
          (decodedText) => {
            void onScanRef.current(decodedText);
          },
          () => { },
        );

        if (!mountedRef.current) {
          try {
            if (scanner.isScanning) {
              await scanner.stop();
            }

            scanner.clear();
          } catch {
            // Ignore cleanup errors after unmount.
          }

          if (scannerRef.current === scanner) {
            scannerRef.current = null;
          }

          return;
        }

        const video = element.querySelector("video");

        if (video) {
          video.style.setProperty("transform", "scaleX(-1)", "important");
          video.style.setProperty(
            "-webkit-transform",
            "scaleX(-1)",
            "important",
          );
          video.style.setProperty("object-fit", "cover", "important");
          video.style.setProperty("width", "100%", "important");
          video.style.setProperty("height", "100%", "important");
        }

        setIsCameraActive(true);
      } catch (error) {
        console.error("[ScannerManual] Failed to start camera:", error);

        if (mountedRef.current) {
          setCameraError(
            error instanceof Error && error.message
              ? error.message
              : "Kamera tidak dapat diakses. Pastikan izin kamera telah diberikan pada browser.",
          );
        }
      } finally {
        isStartingRef.current = false;

        if (mountedRef.current) {
          setIsStarting(false);
        }
      }
    },
    [stopCamera],
  );

  useEffect(() => {
    mountedRef.current = true;

    const mediaQuery = window.matchMedia(
      `(min-width: ${DESKTOP_BREAKPOINT}px)`,
    );

    const handleModeChange = () => {
      const nextMode = mediaQuery.matches;

      if (modeRef.current === nextMode && restartRef.current) return;

      modeRef.current = nextMode;
      setIsDesktop(nextMode);

      if (restartRef.current) {
        void restartRef.current();
      }
    };

    restartRef.current = async () => {
      if (!mountedRef.current) return;

      await startCamera(modeRef.current);
    };

    modeRef.current = mediaQuery.matches;
    setIsDesktop(mediaQuery.matches);

    const initialTimer = window.setTimeout(() => {
      void startCamera(mediaQuery.matches);
    }, 200);

    mediaQuery.addEventListener("change", handleModeChange);

    return () => {
      mountedRef.current = false;

      window.clearTimeout(initialTimer);
      mediaQuery.removeEventListener("change", handleModeChange);

      restartRef.current = null;

      void stopCamera();
    };
  }, [startCamera, stopCamera]);

  const retryCamera = () => {
    void startCamera(isDesktop);
  };

  return (
    <div className="space-y-3.5">
      <style>
        {`
          #${CAMERA_REGION_ID} {
            position: relative;
            width: 100%;
            height: 100%;
            overflow: hidden;
          }

          #${CAMERA_REGION_ID} video {
            transform: scaleX(-1) !important;
            -webkit-transform: scaleX(-1) !important;
            object-fit: cover !important;
            width: 100% !important;
            height: 100% !important;
          }
        `}
      </style>

      <section className="flex flex-col overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs">
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#E5EAE6] bg-[#F5F7F5] px-3.5 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EA] text-[#287A50]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-3.5 w-3.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
                />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>

            <div className="min-w-0">
              <h2 className="text-xs font-medium text-[#202824]">
                Scanner Kamera Perangkat
              </h2>

              <p className="text-[10px] text-[#78827C]">
                Memindai langsung melalui lensa kamera smartphone / laptop
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-medium transition ${soundEnabled
                  ? "border-[#65B98A]/40 bg-[#E6F2EA] text-[#287A50]"
                  : "border-[#E5EAE6] bg-white text-[#78827C] hover:bg-[#F5F7F5]"
                }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-3 w-3"
              >
                {soundEnabled ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 5 6 9H3v6h3l5 4V5Zm4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6"
                  />
                )}
              </svg>

              <span>{soundEnabled ? "Suara Aktif" : "Suara"}</span>
            </button>

            <ScannerStatusIndicator status={status} modeLabel="Kamera" />
          </div>
        </div>

        {/* Camera Preview */}
        <div className="p-3.5 sm:p-4">
          <div
            className={`relative mx-auto w-full overflow-hidden rounded-xl bg-gray-950 p-2 sm:p-3 ${isDesktop
                ? "aspect-video max-w-[800px]"
                : "aspect-square max-w-[480px]"
              }`}
          >
            {/* Camera */}
            <div
              id={CAMERA_REGION_ID}
              className="h-full w-full overflow-hidden rounded-lg"
            />

            {/* Notification Overlay */}
            {notification && (
              <div className="absolute left-3 right-3 top-3 z-30 sm:left-4 sm:right-4 sm:top-4">
                <ScannerResultBanner notification={notification} />
              </div>
            )}

            {/* Starting Overlay */}
            {isStarting && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gray-950/90 text-center">
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-gray-600 border-t-emerald-400" />

                <p className="mt-2.5 text-xs text-white">
                  Menyiapkan kamera...
                </p>

                <p className="mt-0.5 text-[9px] text-gray-400">
                  Mohon izinkan akses kamera pada browser.
                </p>
              </div>
            )}

            {/* Camera Error */}
            {cameraError && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gray-950/95 p-4 text-center">
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v4m0 4h.01M10.3 3.86 2.82 17a2 2 0 0 0 1.74 3h14.88a2 2 0 0 0 1.74-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
                    />
                  </svg>
                </div>

                <h3 className="text-xs font-medium text-white">
                  Kamera Tidak Dapat Digunakan
                </h3>

                <p className="mt-1 max-w-sm text-[10px] leading-snug text-gray-400">
                  {cameraError}
                </p>

                <button
                  type="button"
                  onClick={retryCamera}
                  className="mt-3 rounded-lg bg-[#287A50] px-3.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#206440]"
                >
                  Coba Akses Lagi
                </button>
              </div>
            )}

            {/* Processing Indicator */}
            {isProcessing && (
              <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/80 px-3.5 py-1 text-[11px] font-medium text-emerald-400 backdrop-blur-xs">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
                <span>Memproses QR...</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className={`mx-auto mt-2.5 flex w-full items-center justify-between gap-2 text-[10px] text-[#78827C] ${isDesktop ? "max-w-[800px]" : "max-w-[480px]"
              }`}
          >
            <span>Arahkan kamera belakang ke QR Code peserta.</span>

            <span className="shrink-0">
              {isCameraActive ? "Deteksi Otomatis" : "Menunggu Kamera"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
