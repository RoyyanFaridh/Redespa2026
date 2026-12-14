
"use client";

import type { Jamaah } from "../../backend/jamaah/types";
import { ConfirmationDialog } from "../common/ConfirmationDialog";

type Props = {
  data: Jamaah;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
};

export default function JamaahDeleteModal({
  data,
  error,
  onConfirm,
  onClose,
}: Props) {
  return (
    <ConfirmationDialog
      title="Hapus Data Jamaah"
      subtitle="Konfirmasi penghapusan anggota"
      message={
        <span>
          Apakah Anda yakin ingin menghapus data Jamaah atas nama{" "}
          <span className="font-semibold text-[#202824]">
            {data.nama}
          </span>{" "}
          dari kelompok{" "}
          <span className="font-semibold text-[#202824]">
            {data.kelompok}
          </span>
          ?
        </span>
      }
      warningNote="Data Jamaah akan dihapus dari daftar aktif. Riwayat presensi dan snapshot kegiatan tetap tersimpan."
      error={error}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}
