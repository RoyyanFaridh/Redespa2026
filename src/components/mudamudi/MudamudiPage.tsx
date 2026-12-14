"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  addMudamudi,
  updateMudamudi,
  deleteMudamudi,
} from "../../backend/mudamudi/actions";

import type {
  Mudamudi,
  ModalState,
  FieldErrors,
} from "../../backend/mudamudi/types";

import { validateClient } from "../../backend/mudamudi/validation";
import { useMudamudiFilter } from "./useMudamudiFilter";

import {
  PageContainer,
  PageHeader,
  Button,
  StatCard,
  ContentGrid,
} from "../common";

import {
  DownloadIcon,
  PlusIcon,
  UsersIcon,
  MaleIcon,
  FemaleIcon,
  GroupsIcon,
} from "../common/icons";

import SearchFilterBar from "./SearchFilterBar";
import MudamudiTableView from "./MudamudiTableView";
import MudamudiFormModal from "./MudamudiFormModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import DetailModal from "./DetailModal";
import ExportModal from "./ExportModal";
import ImportModal from "./ImportModal";
import MudamudiQRModal from "./MudamudiQRModal";
import ExportDropdown from "./ExportDropdown";
import { exportBatchQRCodeZip } from "../../backend/mudamudi/exportQRBatch";

type Props = {
  initialData: Mudamudi[];
};

function getActionError(result: unknown): string {
  if (!result || typeof result !== "object") {
    return "Terjadi kesalahan. Silakan coba kembali.";
  }

  const actionResult = result as {
    message?: unknown;
    errors?: unknown;
  };

  if (
    typeof actionResult.message === "string" &&
    actionResult.message.trim()
  ) {
    return actionResult.message;
  }

  if (Array.isArray(actionResult.errors)) {
    return actionResult.errors.map((item) => String(item)).join(", ");
  }

  if (actionResult.errors && typeof actionResult.errors === "object") {
    return Object.values(actionResult.errors as Record<string, unknown>)
      .flat()
      .map((item) => String(item))
      .join(", ");
  }

  if (typeof actionResult.errors === "string") {
    return actionResult.errors;
  }

  return "Terjadi kesalahan. Silakan coba kembali.";
}

export default function MudamudiPage({ initialData }: Props) {
  const router = useRouter();

  const [modal, setModal] = useState<ModalState | null>(null);
  const [detailData, setDetailData] = useState<Mudamudi | null>(null);
  const [qrData, setQrData] = useState<Mudamudi | null>(null);

  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const [isExportingQR, setIsExportingQR] = useState(false);
  const [qrExportProgress, setQrExportProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const filter = useMudamudiFilter(initialData);

  async function handleExportQR() {
    if (isExportingQR) return;

    try {
      setIsExportingQR(true);
      setError("");
      setQrExportProgress({ current: 0, total: initialData.length });

      await exportBatchQRCodeZip(initialData, (current, total) => {
        setQrExportProgress({ current, total });
      });
    } catch (err) {
      console.error("Gagal mengekspor QR Code batch:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengunduh QR Code. Silakan coba kembali.",
      );
    } finally {
      setIsExportingQR(false);
      setQrExportProgress(null);
    }
  }

  function closeModal() {
    setModal(null);
    setFieldErrors({});
    setError("");
  }

  function openAddModal() {
    setError("");
    setFieldErrors({});
    setModal({ type: "add" });
  }

  function openDetailModal(data: Mudamudi) {
    setError("");
    setFieldErrors({});
    setDetailData(data);
  }

  function closeDetailModal() {
    setDetailData(null);
  }

  function openQRModal(data: Mudamudi) {
    setQrData(data);
  }

  function closeQRModal() {
    setQrData(null);
  }

  function openEditModal(data: Mudamudi) {
    setError("");
    setFieldErrors({});
    setModal({
      type: "edit",
      data,
    });
  }

  function openDeleteModal(data: Mudamudi) {
    setError("");
    setFieldErrors({});
    setModal({
      type: "delete",
      data,
    });
  }

  async function handleAddSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const nama = String(formData.get("nama") ?? "");
    const kelas = String(formData.get("kelas") ?? "");
    const kelompok = String(formData.get("kelompok") ?? "");
    const jenisKelamin = String(formData.get("jenis_kelamin") ?? "");
    const tahunLahir = String(formData.get("tahun_lahir") ?? "");

    const errors = validateClient(
      nama,
      kelas,
      kelompok,
      jenisKelamin,
      tahunLahir,
    );

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setError("");

    try {
      const result = await addMudamudi(formData);

      if (!result.success) {
        setError(getActionError(result));
        return;
      }

      closeModal();
      router.refresh();
    } catch (err) {
      console.error("Gagal menambahkan data Muda-Mudi:", err);
      setError("Terjadi kesalahan saat menambahkan data Muda-Mudi.");
    }
  }

  async function handleEditSubmit(
    e: React.FormEvent<HTMLFormElement>,
    id: number,
  ) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const nama = String(formData.get("nama") ?? "");
    const kelas = String(formData.get("kelas") ?? "");
    const kelompok = String(formData.get("kelompok") ?? "");
    const jenisKelamin = String(formData.get("jenis_kelamin") ?? "");
    const tahunLahir = String(formData.get("tahun_lahir") ?? "");

    const errors = validateClient(
      nama,
      kelas,
      kelompok,
      jenisKelamin,
      tahunLahir,
    );

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setError("");

    try {
      const result = await updateMudamudi(id, formData);

      if (!result.success) {
        setError(getActionError(result));
        return;
      }

      closeModal();
      router.refresh();
    } catch (err) {
      console.error("Gagal memperbarui data Muda-Mudi:", err);
      setError("Terjadi kesalahan saat memperbarui data Muda-Mudi.");
    }
  }

  async function handleDelete(id: number) {
    setError("");

    try {
      const result = await deleteMudamudi(id);

      if (!result.success) {
        setError(getActionError(result));
        return;
      }

      closeModal();
      router.refresh();
    } catch (err) {
      console.error("Gagal menghapus data Muda-Mudi:", err);
      setError("Terjadi kesalahan saat menghapus data Muda-Mudi.");
    }
  }

  function handleImportSuccess() {
    router.refresh();
  }

  const totalLaki = initialData.filter(
    (item) => item.jenis_kelamin === "Laki-laki",
  ).length;

  const totalPerempuan = initialData.filter(
    (item) => item.jenis_kelamin === "Perempuan",
  ).length;

  const totalKelompok = new Set(
    initialData.map((item) => item.kelompok).filter(Boolean),
  ).size;

  return (
    <PageContainer className="w-full min-w-0 max-w-none">
      <PageHeader
        eyebrow="REDESPA"
        title="Data Muda-Mudi"
        description="Kelola data generasi penerus Muda-Mudi Desa Pandak."
        actions={
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 shrink-0 [&>button]:!h-10 [&>button]:!w-10 [&>button]:!min-w-0 [&>button]:!justify-center [&>button]:!gap-0 [&>button]:!px-0 md:h-auto md:w-auto md:[&>button]:!h-9 md:[&>button]:!w-auto md:[&>button]:!gap-2 md:[&>button]:!px-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowImportModal(true)}
                aria-label="Import data"
                title="Import data"
                leftIcon={
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                    <DownloadIcon className="!h-4 !w-4" />
                  </span>
                }
              >
                <span className="hidden md:inline">Import</span>
              </Button>
            </div>

            <ExportDropdown
              onExportData={() => setShowExportModal(true)}
              onExportQR={handleExportQR}
              isExportingQR={isExportingQR}
            />

            <div className="h-10 w-10 shrink-0 [&>button]:!h-10 [&>button]:!w-10 [&>button]:!min-w-0 [&>button]:!justify-center [&>button]:!gap-0 [&>button]:!px-0 md:h-auto md:w-auto md:[&>button]:!h-9 md:[&>button]:!w-auto md:[&>button]:!gap-2 md:[&>button]:!px-3">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={openAddModal}
                aria-label="Tambah Muda-Mudi"
                title="Tambah Muda-Mudi"
                leftIcon={
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                    <PlusIcon className="!h-4 !w-4" />
                  </span>
                }
              >
                <span className="hidden md:inline">Tambah</span>
              </Button>
            </div>
          </div>
        }
      />

      <div className="w-full min-w-0">
        <ContentGrid
          columns={4}
          className="mb-1 grid w-full min-w-0 grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            size="sm"
            label="TOTAL MUDA-MUDI"
            value={initialData.length}
            description="Terdaftar dalam database"
            icon={<UsersIcon className="h-4 w-4 text-[#7C3AED]" />}
            iconBg="bg-[#F3E8FF]"
          />

          <StatCard
            size="sm"
            label="LAKI-LAKI"
            value={totalLaki}
            description={`${initialData.length > 0 ? Math.round((totalLaki / initialData.length) * 100) : 0}% dari total`}
            icon={<MaleIcon className="h-4 w-4 text-[#2563EB]" />}
            iconBg="bg-[#DBEAFE]"
          />

          <StatCard
            size="sm"
            label="PEREMPUAN"
            value={totalPerempuan}
            description={`${initialData.length > 0 ? Math.round((totalPerempuan / initialData.length) * 100) : 0}% dari total`}
            icon={<FemaleIcon className="h-4 w-4 text-[#DB2777]" />}
            iconBg="bg-[#FCE7F3]"
          />

          <StatCard
            size="sm"
            label="KELOMPOK"
            value={totalKelompok}
            description="Kelompok terdistribusi"
            icon={<GroupsIcon className="h-4 w-4 text-[#0D9488]" />}
            iconBg="bg-[#CCFBF1]"
          />
        </ContentGrid>
      </div>

      <section className="w-full min-w-0 pt-1">
        <div className="w-full min-w-0">
          <SearchFilterBar
            search={filter.search}
            setSearch={filter.setSearch}
            filterKelas={filter.filterKelas}
            setFilterKelas={filter.setFilterKelas}
            filterKelompok={filter.filterKelompok}
            setFilterKelompok={filter.setFilterKelompok}
            filterJenisKelamin={filter.filterJenisKelamin}
            setFilterJenisKelamin={filter.setFilterJenisKelamin}
            sortConfig={filter.sortConfig}
            setSortConfig={filter.setSortConfig}
            hasActiveFilters={filter.hasActiveFilters}
            onReset={filter.resetAll}
          />
        </div>

        <MudamudiTableView
          data={filter.displayedData}
          totalCount={initialData.length}
          sortIndicator={filter.sortIndicator}
          toggleSort={filter.toggleSort}
          filterKey={filter.filterKey}
          onDetail={openDetailModal}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
          onShowQR={openQRModal}
        />
      </section>

      {detailData && (
        <DetailModal data={detailData} onClose={closeDetailModal} />
      )}

      {qrData && (
        <MudamudiQRModal data={qrData} onClose={closeQRModal} />
      )}

      {modal?.type === "add" && (
        <MudamudiFormModal
          mode="add"
          fieldErrors={fieldErrors}
          error={error}
          onSubmit={handleAddSubmit}
          onClose={closeModal}
        />
      )}

      {modal?.type === "edit" && (
        <MudamudiFormModal
          mode="edit"
          initialData={modal.data}
          fieldErrors={fieldErrors}
          error={error}
          onSubmit={(e: React.FormEvent<HTMLFormElement>) =>
            handleEditSubmit(e, modal.data.id)
          }
          onClose={closeModal}
        />
      )}

      {modal?.type === "delete" && (
        <DeleteConfirmModal
          data={modal.data}
          error={error}
          onConfirm={() => handleDelete(modal.data.id)}
          onClose={closeModal}
        />
      )}

      {showExportModal && (
        <ExportModal
          allData={initialData}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onSuccess={handleImportSuccess}
        />
      )}

      {isExportingQR && qrExportProgress && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-[#287A50]/30 bg-white px-4 py-3 shadow-xl shadow-black/10">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6F2EA] text-[#287A50]">
            <svg
              className="h-4 w-4 animate-spin text-[#287A50]"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#202824]">
              Mengunduh QR Code Batch...
            </p>
            <p className="text-[10px] text-[#78827C]">
              {qrExportProgress.current} dari {qrExportProgress.total} QR
              diproses (
              {Math.round(
                (qrExportProgress.current /
                  Math.max(qrExportProgress.total, 1)) *
                100,
              )}
              %)
            </p>
          </div>
        </div>
      )}
    </PageContainer>
  );
}