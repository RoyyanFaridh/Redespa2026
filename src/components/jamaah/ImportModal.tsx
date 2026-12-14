
"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  parseJamaahExcel,
  type ImportRow,
} from "../../backend/jamaah/importExcel";
import { importJamaah } from "../../backend/jamaah/actions";

import {
  ModalWrapper,
  Button,
  IconButton,
  UploadIcon,
  CloseIcon,
  AlertCircleIcon,
  CheckIcon,
} from "../common";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function ImportModal({
  isOpen,
  onClose,
  onSuccess,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<ImportRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const [mode, setMode] = useState<"insert_only" | "upsert">("insert_only");
  const [importCompleted, setImportCompleted] = useState(false);
  const [importSummary, setImportSummary] = useState("");

  function resetFile() {
    if (loading) return;

    setFile(null);
    setPreviewRows([]);
    setErrors([]);
    setError("");
    setStep("upload");
    setMode("insert_only");
    setImportCompleted(false);
    setImportSummary("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleClose() {
    if (loading) return;

    resetFile();
    onClose();
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (loading) return;

    const selectedFile = e.target.files?.[0] ?? null;

    setError("");
    setPreviewRows([]);
    setErrors([]);
    setStep("upload");
    setImportCompleted(false);
    setImportSummary("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setError("File harus berformat .xlsx.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function handlePreview() {
    if (loading) return;

    if (!file) {
      setError("Pilih file Excel terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    setPreviewRows([]);
    setErrors([]);

    try {
      const buffer = await file.arrayBuffer();
      const result = await parseJamaahExcel(buffer);

      if (result.errors && result.errors.length > 0) {
        setErrors(
          result.errors.map(
            (item) => `Baris ${item.rowNumber}: ${item.message}`,
          ),
        );
        setStep("preview");
        return;
      }

      setPreviewRows(result.data);
      setStep("preview");

      if (result.data.length === 0) {
        setError("Tidak ditemukan data yang dapat diimpor dari file.");
      }
    } catch (err) {
      console.error("Gagal memeriksa file Jamaah:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal membaca file Excel. Pastikan format file valid.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleImport() {
    if (loading) return;

    if (previewRows.length === 0) {
      setError("Tidak ada data yang dapat diimpor.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await importJamaah(previewRows, mode);

      if (!result.success) {
        setError(
          result.errors?.join("\n") || "Gagal mengimpor data Jamaah.",
        );
        return;
      }

      setImportSummary(
        `${result.errors?.length ? result.errors.join("\n") : `Berhasil mengimpor ${previewRows.length} data Jamaah.`}`,
      );

      setImportCompleted(true);
      onSuccess();
      handleClose();
    } catch (err) {
      console.error("Gagal mengimpor data Jamaah:", err);

      setError(
        err instanceof Error
          ? `Terjadi kesalahan saat impor: ${err.message}`
          : "Terjadi kesalahan saat menyimpan data ke database.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const canImport =
    previewRows.length > 0 && !loading && !importCompleted;

  return (
    <ModalWrapper
      size="xl"
      onClose={loading ? () => { } : handleClose}
    >
      <div className="flex max-h-[85dvh] min-h-0 w-full flex-col overflow-hidden bg-white">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5EAE6] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E5EAE6] bg-[#E6F2EA] text-[#287A50] sm:h-9 sm:w-9">
              <UploadIcon className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <h2 className="text-xs font-semibold tracking-tight text-[#202824]">
                Import Data Jamaah
              </h2>

              <p className="mt-0.5 text-[10px] leading-4 text-[#78827C]">
                Tambahkan data Jamaah dari file Excel
              </p>
            </div>
          </div>

          <IconButton
            label="Tutup"
            variant="ghost"
            size="md"
            onClick={handleClose}
            disabled={loading}
          >
            <CloseIcon className="h-4 w-4" />
          </IconButton>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-6 sm:py-5">
          {error && (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 sm:mb-4 sm:px-3.5 sm:py-3"
            >
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />

              <p className="whitespace-pre-line text-[10px] leading-4 text-red-600">
                {error}
              </p>
            </div>
          )}

          {importSummary && (
            <div className="mb-3 rounded-xl border border-[#65B98A]/30 bg-[#E6F2EA] px-3 py-3 sm:mb-4 sm:px-4">
              <div className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#287A50]" />

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#206440]">
                    Ringkasan Hasil Impor
                  </p>

                  <p className="mt-1 whitespace-pre-line text-[9px] leading-4 text-[#206440]">
                    {importSummary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === "upload" && (
            <div className="space-y-3">
              <div className="relative rounded-xl border-2 border-dashed border-[#E5EAE6] bg-[#F5F7F5]/50 p-5 text-center transition-colors hover:border-[#287A50]/40 hover:bg-[#F4F9F6]">
                <input
                  ref={inputRef}
                  type="file"
                  accept=".xlsx"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />

                <div className="pointer-events-none flex flex-col items-center">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2EA] text-[#287A50]">
                    <UploadIcon className="h-5 w-5" />
                  </div>

                  <p className="text-xs font-semibold text-[#202824]">
                    {file
                      ? file.name
                      : "Klik atau seret file Excel ke sini"}
                  </p>

                  <p className="mt-0.5 text-[10px] text-[#78827C]">
                    Hanya format .xlsx yang didukung
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5EAE6] bg-white px-3.5 py-3">
                <p className="text-[10px] font-semibold text-[#202824]">
                  Petunjuk Impor
                </p>

                <ul className="mt-1.5 space-y-1 text-[9px] leading-4 text-[#78827C]">
                  <li>• Gunakan template Excel data Jamaah.</li>
                  <li>• Pastikan nama kolom sesuai dengan template.</li>
                  <li>• Periksa kembali isi file sebelum melakukan impor.</li>
                </ul>
              </div>
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-3">
              {previewRows.length > 0 && errors.length === 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-[#287A50]/20 bg-[#E6F2EA]/60 p-3 text-[#287A50]">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />

                  <div>
                    <p className="text-[11px] font-semibold">
                      File berhasil divalidasi
                    </p>

                    <p className="mt-0.5 text-[10px] leading-4">
                      {previewRows.length} baris data valid siap diimpor.
                    </p>
                  </div>
                </div>
              )}

              {errors.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-3">
                  <div className="mb-2 flex items-center gap-2">
                    <AlertCircleIcon className="h-4 w-4 shrink-0 text-red-500" />

                    <p className="text-[10px] font-semibold text-red-700">
                      Ditemukan kesalahan pada file
                    </p>
                  </div>

                  <ul className="max-h-40 space-y-1 overflow-y-auto text-[10px] leading-4 text-red-600">
                    {errors.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {previewRows.length > 0 && errors.length === 0 && (
                <section>
                  <p className="mb-2 text-[11px] font-semibold text-[#202824]">
                    Mode Penyimpanan
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${mode === "insert_only"
                          ? "border-[#287A50] bg-[#E6F2EA]/30 text-[#202824]"
                          : "border-[#E5EAE6] bg-white text-[#78827C] hover:bg-[#F5F7F5]"
                        }`}
                    >
                      <input
                        type="radio"
                        name="importMode"
                        className="mt-0.5 accent-[#287A50]"
                        checked={mode === "insert_only"}
                        onChange={() => setMode("insert_only")}
                        disabled={loading}
                      />

                      <div>
                        <p className="text-xs font-semibold text-[#202824]">
                          Hanya Data Baru
                        </p>

                        <p className="mt-0.5 text-[10px] leading-4 text-[#78827C]">
                          Lewati data yang sudah ada di database.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${mode === "upsert"
                          ? "border-[#287A50] bg-[#E6F2EA]/30 text-[#202824]"
                          : "border-[#E5EAE6] bg-white text-[#78827C] hover:bg-[#F5F7F5]"
                        }`}
                    >
                      <input
                        type="radio"
                        name="importMode"
                        className="mt-0.5 accent-[#287A50]"
                        checked={mode === "upsert"}
                        onChange={() => setMode("upsert")}
                        disabled={loading}
                      />

                      <div>
                        <p className="text-xs font-semibold text-[#202824]">
                          Perbarui / Tambah
                        </p>

                        <p className="mt-0.5 text-[10px] leading-4 text-[#78827C]">
                          Perbarui data yang sudah ada dan tambahkan data baru.
                        </p>
                      </div>
                    </label>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        <footer className="relative z-10 flex shrink-0 flex-col-reverse gap-2 border-t border-[#E5EAE6] bg-[#F5F7F5] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-3.5">
          <p className="text-[9px] leading-4 text-[#78827C]">
            {step === "preview"
              ? `${previewRows.length} data siap diimpor`
              : "Periksa file sebelum menjalankan impor."}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={step === "preview" ? resetFile : handleClose}
              disabled={loading}
            >
              {step === "preview" ? "Ganti File" : "Batal"}
            </Button>

            {step === "upload" ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handlePreview}
                disabled={!file || loading}
                isLoading={loading}
              >
                {loading ? "Memeriksa..." : "Periksa Data"}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleImport}
                disabled={!canImport}
                isLoading={loading}
              >
                {loading
                  ? "Mengimpor..."
                  : `Simpan ${previewRows.length} Data`}
              </Button>
            )}
          </div>
        </footer>
      </div>
    </ModalWrapper>
  );
}
