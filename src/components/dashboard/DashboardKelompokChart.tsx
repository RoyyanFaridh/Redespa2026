
"use client";

import type { KelompokStat } from "../../backend/admin/dashboard-actions";
import { Card, CardBody } from "../common";

type Props = {
  data: KelompokStat[];
  totalAnggota: number;
};

const KELOMPOK_COLOR_MAP: Record<string, string> = {
  Carikan: "bg-[#287A50]",
  "Pandak 1": "bg-blue-500",
  "Pandak 2": "bg-emerald-500",
  "Pandak 3": "bg-amber-500",
  "Pandak 4": "bg-purple-500",
  Payungan: "bg-cyan-500",
};

const DEFAULT_COLOR = "bg-[#287A50]";

export function DashboardKelompokChart({
  data,
  totalAnggota,
}: Props) {
  const kelompokTerbanyak =
    data.length > 0
      ? data.reduce((highest, current) =>
        current.jumlah > highest.jumlah ? current : highest,
      )
      : null;

  const rataRata =
    data.length > 0
      ? Math.round(totalAnggota / data.length)
      : 0;

  return (
    <Card className="shadow-2xs">
      <CardBody className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-[#202824] sm:text-[13px]">
              Distribusi Anggota per Kelompok
            </h3>
            <p className="mt-1 text-[10px] text-[#78827C] sm:text-[11px]">
              Sebaran jamaah di 6 kelompok wilayah Desa Pandak.
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[9px] font-medium text-[#8A948E]">
              Total Jamaah
            </p>
            <p className="mt-0.5 text-lg font-bold leading-none tracking-tight text-[#287A50] sm:text-xl">
              {totalAnggota.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-[#E5EAE6] py-2.5">
          <p className="text-[10px] text-[#78827C]">
            Terbanyak:{" "}
            <span className="font-semibold text-[#202824]">
              {kelompokTerbanyak?.kelompok ?? "-"}
            </span>
          </p>

          <span className="hidden h-3 w-px bg-[#E5EAE6] sm:block" />

          <p className="text-[10px] text-[#78827C]">
            Rata-rata:{" "}
            <span className="font-semibold text-[#202824]">
              {rataRata.toLocaleString("id-ID")} Jamaah
            </span>
          </p>
        </div>

        {/* Group Distribution */}
        {data.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {data.map((item) => {
              const colors =
                KELOMPOK_COLOR_MAP[item.kelompok] ?? DEFAULT_COLOR;

              const percentage =
                totalAnggota > 0
                  ? Math.round((item.jumlah / totalAnggota) * 100)
                  : 0;

              return (
                <Card
                  key={item.kelompok}
                  className="rounded-xl shadow-none transition hover:border-[#65B98A]/50 hover:bg-[#FAFCFA]"
                >
                  <CardBody className="p-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${colors}`}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[10px] font-medium text-[#536057] sm:text-[11px]">
                        {item.kelompok}
                      </span>
                    </div>

                    <p className="mt-2 text-xl font-bold leading-none tracking-tight text-[#202824] tabular-nums">
                      {item.jumlah.toLocaleString("id-ID")}
                    </p>

                    <p className="mt-1 text-[10px] text-[#8A948E] tabular-nums">
                      {percentage}% dari total
                    </p>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-[#DCE5DE] bg-[#F8FAF8] px-4 py-7 text-center">
            <p className="text-[11px] font-medium text-[#536057]">
              Belum ada data kelompok
            </p>
            <p className="mt-1 text-[10px] text-[#8A948E]">
              Data distribusi anggota belum tersedia.
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

export default DashboardKelompokChart;
