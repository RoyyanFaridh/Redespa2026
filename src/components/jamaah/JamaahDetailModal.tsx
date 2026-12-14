
"use client";

import type { Jamaah } from "../../backend/jamaah/types";
import {
  toTitleCase,
  getInitials,
  getAvatarColor,
} from "../../backend/mudamudi/format";
import {
  ModalWrapper,
  Button,
  Badge,
  InfoRow,
  CloseIcon,
} from "../common";

type Props = {
  data: Jamaah;
  onClose: () => void;
};

export default function JamaahDetailModal({ data, onClose }: Props) {
  const avatarColor = getAvatarColor(data.nama);

  return (
    <ModalWrapper onClose={onClose} size="md">
      <div className="flex max-h-[90dvh] min-h-0 w-full flex-col overflow-hidden bg-white">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5EAE6] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-medium text-white ring-2 ${avatarColor.ring}`}
              style={{ backgroundColor: avatarColor.bg }}
            >
              {getInitials(data.nama)}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-[11px] font-semibold leading-5 text-[#202824]">
                {toTitleCase(data.nama)}
              </h2>
              <p className="mt-0.5 text-[9px] leading-4 text-[#78827C]">
                Detail Data Jamaah
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[#78827C] transition hover:bg-[#F0F4F1] hover:text-[#202824]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <section className="space-y-3 rounded-xl border border-[#E5EAE6] bg-[#F5F7F5] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EAE6] pb-2">
              <h3 className="text-[10px] font-semibold tracking-tight text-[#202824]">
                Informasi Kelompok
              </h3>

              <Badge variant="success" size="sm">
                {data.kelompok || "-"}
              </Badge>
            </div>

            <div className="space-y-2">
              <InfoRow
                label="Kelompok"
                value={data.kelompok || "-"}
              />
              <InfoRow
                label="Jenis Kelamin"
                value={data.jenis_kelamin || "-"}
              />
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-[#E5EAE6] bg-white p-3.5 shadow-xs">
            <h3 className="border-b border-[#E5EAE6] pb-2 text-[10px] font-semibold tracking-tight text-[#202824]">
              Informasi Pribadi
            </h3>

            <div className="space-y-2">
              <InfoRow
                label="Nama Lengkap"
                value={toTitleCase(data.nama)}
              />
              <InfoRow
                label="Tempat Lahir"
                value={data.tempat_lahir || "-"}
              />
              <InfoRow
                label="Tahun Lahir"
                value={
                  data.tahun_lahir !== null &&
                    data.tahun_lahir !== undefined
                    ? String(data.tahun_lahir)
                    : "-"
                }
              />
              <InfoRow
                label="Pekerjaan"
                value={data.pekerjaan || "-"}
              />
              <InfoRow
                label="No. HP"
                value={data.no_hp || "-"}
              />
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-[#E5EAE6] bg-white p-3.5 shadow-xs">
            <h3 className="border-b border-[#E5EAE6] pb-2 text-[10px] font-semibold tracking-tight text-[#202824]">
              Identitas Presensi
            </h3>

            <div>
              <span className="text-[9px] font-medium text-[#78827C]">
                ID Kode QR Presensi
              </span>
              <p className="mt-1 break-all rounded-lg border border-[#E5EAE6] bg-[#F5F7F5] p-2.5 font-mono text-[10px] text-[#78827C]">
                {data.qr_id || "-"}
              </p>
            </div>
          </section>
        </div>

        <footer className="flex shrink-0 items-center justify-end border-t border-[#E5EAE6] bg-[#F5F7F5] px-4 py-3 sm:px-5">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
          >
            Tutup
          </Button>
        </footer>
      </div>
    </ModalWrapper>
  );
}
