"use client";

import type { Mudamudi, SortKey } from "../../backend/mudamudi/types";
import {
  toTitleCase,
  getInitials,
  getAvatarColor,
} from "../../backend/mudamudi/format";
import {
  DetailIcon,
  EditIcon,
  DeleteIcon,
  UsersIcon,
  QRCodeIcon,
  SortIcon,
  IconButton,
  Badge,
} from "../common";

type Props = {
  data: Mudamudi[];
  startIndex: number;
  sortIndicator: (key: SortKey) => string;
  toggleSort: (key: SortKey) => void;
  onDetail: (s: Mudamudi) => void;
  onEdit: (s: Mudamudi) => void;
  onDelete: (s: Mudamudi) => void;
  onShowQR: (s: Mudamudi) => void;
};

const HEADER_CELL =
  "px-3.5 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.07em] text-[#78827C]";

function getKelasList(kelas: unknown): string[] {
  if (Array.isArray(kelas)) {
    return kelas.map(String).map((item) => item.trim()).filter(Boolean);
  }

  if (typeof kelas === "string") {
    return kelas.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

function SortIndicator({ indicator }: { indicator: string }) {
  const direction =
    indicator === " ▲"
      ? "asc"
      : indicator === " ▼"
        ? "desc"
        : "none";

  const active = direction !== "none";

  return (
    <span
      aria-hidden="true"
      className={[
        "inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded",
        "transition-colors",
        active
          ? "bg-[#E6F2EA] text-[#287A50]"
          : "text-[#A0AAA3] group-hover:bg-[#E5EAE6] group-hover:text-[#78827C]",
      ].join(" ")}
    >
      <SortIcon
        direction={direction}
        className="h-3 w-3"
      />
    </span>
  );
}

function RowNumber({ value }: { value: number }) {
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[#F5F7F5] px-1 text-[9px] font-normal tabular-nums text-[#78827C] transition-colors group-hover:bg-[#E6F2EA] group-hover:text-[#287A50]">
      {value}
    </span>
  );
}

export default function DesktopTable({
  data,
  startIndex,
  sortIndicator,
  toggleSort,
  onDetail,
  onEdit,
  onDelete,
  onShowQR,
}: Props) {
  const columns: { key: SortKey; label: string }[] = [
    { key: "kelompok", label: "Kelompok" },
    { key: "nama", label: "Nama" },
  ];

  return (
    <section
      aria-label="Daftar Muda-Mudi"
      className="hidden overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-xs md:block"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E5EAE6] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E5EAE6] bg-[#E6F2EA] text-[#287A50]">
            <UsersIcon className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h2 className="text-[12px] font-bold tracking-tight text-[#202824]">
              Daftar Muda-Mudi
            </h2>
            <p className="mt-0.5 text-[10px] leading-3.5 text-[#78827C]">
              Data anggota Muda-Mudi dan informasi presensi
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5EAE6] bg-[#F5F7F5] px-2.5 py-1 text-[10px] font-medium text-[#202824]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#287A50]" />
          {data.length} Muda-Mudi
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-200 table-fixed border-collapse text-center">
          <colgroup>
            <col className="w-12" />
            <col className="w-[22%]" />
            <col className="w-[32%]" />
            <col className="w-[12%]" />
            <col className="w-[16%]" />
            <col className="w-[18%]" />
          </colgroup>

          <thead>
            <tr className="border-b border-[#E5EAE6] bg-[#F5F7F5]">
              <th scope="col" className={HEADER_CELL}>
                No.
              </th>

              {columns.map((column) => {
                const indicator = sortIndicator(column.key);
                const active = Boolean(indicator);

                return (
                  <th key={column.key} scope="col" className={HEADER_CELL}>
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      aria-label={`Urutkan berdasarkan ${column.label}`}
                      className={[
                        "group inline-flex min-h-7 items-center justify-center gap-1.5 rounded-md",
                        "transition-colors hover:text-[#287A50]",
                        "focus-visible:outline-none focus-visible:ring-2",
                        "focus-visible:ring-[#287A50] focus-visible:ring-offset-2",
                        active ? "font-bold text-[#287A50]" : "",
                      ].join(" ")}
                    >
                      <span>{column.label}</span>
                      <SortIndicator indicator={indicator} />
                    </button>
                  </th>
                );
              })}

              <th scope="col" className={HEADER_CELL}>
                JK
              </th>

              <th scope="col" className={HEADER_CELL}>
                Kelas
              </th>

              <th scope="col" className={HEADER_CELL}>
                Aksi
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5EAE6]">
            {data.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <span className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F2EA] text-[#287A50]">
                      <UsersIcon className="h-4 w-4" />
                    </span>

                    <p className="text-[12px] font-bold text-[#202824]">
                      Tidak ada data
                    </p>
                    <p className="mt-1 text-[11px] leading-4.5 text-[#78827C]">
                      Belum ada data anggota yang cocok dengan filter atau
                      pencarian saat ini.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((s, i) => {
                const avatarColor = getAvatarColor(s.nama);
                const kelasList = getKelasList(s.kelas);

                return (
                  <tr
                    key={s.id}
                    className="group transition-colors duration-150 hover:bg-[#F5F7F5]"
                  >
                    <td className="px-3 py-3 text-center align-middle">
                      <RowNumber value={startIndex + i + 1} />
                    </td>

                    <td className="px-3.5 py-3 text-center align-middle text-[11px] font-normal text-[#202824]">
                      {s.kelompok || "-"}
                    </td>

                    <td className="px-3.5 py-3 text-left align-middle">
                      <div className="flex items-center justify-start gap-2.5">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 ${avatarColor.ring}`}
                          style={{ backgroundColor: avatarColor.bg }}
                        >
                          {getInitials(s.nama)}
                        </div>

                        <span className="wrap-break-word text-left text-[11px] font-medium leading-relaxed text-[#202824] transition-colors group-hover:text-[#287A50]">
                          {toTitleCase(s.nama)}
                        </span>
                      </div>
                    </td>

                    <td className="px-3.5 py-3 text-center align-middle text-[11px] font-normal text-[#78827C]">
                      {s.jenis_kelamin === "Laki-laki"
                        ? "L"
                        : s.jenis_kelamin === "Perempuan"
                          ? "P"
                          : "-"}
                    </td>

                    <td className="px-3.5 py-3 text-center align-middle">
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {kelasList.length > 0 ? (
                          kelasList.map((kelas) => (
                            <Badge key={kelas} variant="success" size="sm">
                              {kelas}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-[10px] text-[#78827C]">-</span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-center align-middle">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onShowQR(s)}
                          aria-label={`Tampilkan QR ${s.nama}`}
                          title="Tampilkan QR"
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-[#E6F2EA] px-2.5 text-[10px] font-bold text-[#287A50] transition hover:bg-[#D5E8DC]"
                        >
                          <QRCodeIcon className="h-3.5 w-3.5" />
                          <span>QR</span>
                        </button>

                        <span
                          aria-hidden="true"
                          className="mx-0.5 h-5 w-px shrink-0 bg-[#E5EAE6]"
                        />

                        <IconButton
                          label={`Detail ${s.nama}`}
                          onClick={() => onDetail(s)}
                        >
                          <DetailIcon className="h-3.5 w-3.5" />
                        </IconButton>

                        <IconButton
                          label={`Edit ${s.nama}`}
                          onClick={() => onEdit(s)}
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </IconButton>

                        <IconButton
                          label={`Hapus ${s.nama}`}
                          onClick={() => onDelete(s)}
                          variant="danger"
                        >
                          <DeleteIcon className="h-3.5 w-3.5" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <footer className="flex min-h-10 items-center justify-center gap-3 border-t border-[#E5EAE6] bg-[#F5F7F5] px-4 py-2.5">
          <p className="text-center text-[10px] text-[#78827C]">
            Menampilkan{" "}
            <span className="font-semibold tabular-nums text-[#202824]">
              {data.length}
            </span>{" "}
            anggota
          </p>

          <p className="inline-flex items-center justify-center gap-1.5 text-center text-[9px] text-[#A0AAA3]">
            <span aria-hidden="true" className="text-sm leading-none">
              +
            </span>
            Klik judul kolom untuk mengurutkan
          </p>
        </footer>
      )}
    </section>
  );
}