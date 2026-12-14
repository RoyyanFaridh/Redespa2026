
"use client";

import { useMemo } from "react";
import type { StatusPresensiStat } from "../../backend/admin/dashboard-actions";
import { Card, CardBody } from "../common";

type Props = {
  data: StatusPresensiStat[];
  totalPresensi: number;
};

const STATUS_CONFIG: Record<
  string,
  {
    bar: string;
    barHover: string;
    text: string;
    dot: string;
  }
> = {
  Hadir: {
    bar: "bg-[#287A50]",
    barHover: "hover:bg-[#1f5f3e]",
    text: "text-[#287A50]",
    dot: "bg-[#287A50]",
  },
  Terlambat: {
    bar: "bg-amber-500",
    barHover: "hover:bg-amber-600",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  Izin: {
    bar: "bg-blue-500",
    barHover: "hover:bg-blue-600",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  Sakit: {
    bar: "bg-purple-500",
    barHover: "hover:bg-purple-600",
    text: "text-purple-700",
    dot: "bg-purple-500",
  },
  Alpa: {
    bar: "bg-rose-500",
    barHover: "hover:bg-rose-600",
    text: "text-rose-700",
    dot: "bg-rose-500",
  },
};

const DEFAULT_STATUS_CONFIG = {
  bar: "bg-gray-400",
  barHover: "hover:bg-gray-500",
  text: "text-gray-700",
  dot: "bg-gray-400",
};

export function DashboardAttendanceSummary({
  data,
  totalPresensi,
}: Props) {
  const maxJumlah = Math.max(...data.map((item) => item.jumlah), 1);

  const kpi = useMemo(() => {
    const map = new Map<string, number>();
    data.forEach((item) => map.set(item.label, item.jumlah));

    const hadir = map.get("Hadir") ?? 0;
    const terlambat = map.get("Terlambat") ?? 0;
    const alpa = map.get("Alpa") ?? 0;

    const totalHadirDanTerlambat = hadir + terlambat;

    const tingkatKehadiran =
      totalPresensi > 0
        ? Math.round((totalHadirDanTerlambat / totalPresensi) * 100)
        : 0;

    const rasioTepatWaktu =
      totalHadirDanTerlambat > 0
        ? Math.round((hadir / totalHadirDanTerlambat) * 100)
        : 0;

    return {
      hadir,
      totalHadirDanTerlambat,
      tingkatKehadiran,
      rasioTepatWaktu,
      alpa,
    };
  }, [data, totalPresensi]);

  return (
    <Card className="flex min-h-[480px] flex-col shadow-2xs">
      <CardBody className="flex flex-1 flex-col gap-5 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5EAE6] pb-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#78827C]">
              Ringkasan Data
            </p>
            <h3 className="mt-0.5 text-xs font-semibold text-[#202824]">
              Distribusi Status Kehadiran
            </h3>
          </div>

          <div className="shrink-0 rounded-xl border border-[#E5EAE6] bg-[#F5F7F5] px-3 py-1.5 text-right">
            <p className="text-[9px] font-medium text-[#78827C]">
              Total Presensi
            </p>
            <p className="text-sm font-bold tabular-nums text-[#202824]">
              {totalPresensi.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-[#48534D]">
              Komposisi Kehadiran
            </p>
            <p className="text-[9px] text-[#8A948E]">
              Proporsi setiap status
            </p>
          </div>

          <div
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E5EAE6]"
            role="img"
            aria-label="Komposisi status presensi"
          >
            {data.map((item) => {
              const config =
                STATUS_CONFIG[item.label] ?? DEFAULT_STATUS_CONFIG;

              const widthPercent =
                totalPresensi > 0
                  ? (item.jumlah / totalPresensi) * 100
                  : 0;

              return (
                <div
                  key={item.label}
                  className={`${config.bar} transition-all duration-300`}
                  style={{ width: `${widthPercent}%` }}
                  title={`${item.label}: ${item.jumlah.toLocaleString("id-ID")} (${Math.round(widthPercent)}%)`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex min-h-[220px] flex-1 flex-col">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-semibold text-[#48534D]">
              Jumlah per Status
            </p>
            <p className="text-[9px] text-[#8A948E]">
              Berdasarkan total presensi
            </p>
          </div>

          <div className="relative isolate flex flex-1 items-end gap-2 border-b border-[#E5EAE6] px-1 pb-1 sm:gap-4">
            <div className="pointer-events-none absolute inset-x-0 top-0 border-b border-dashed border-[#E5EAE6]" />
            <div className="pointer-events-none absolute inset-x-0 top-1/3 border-b border-dashed border-[#E5EAE6]/70" />
            <div className="pointer-events-none absolute inset-x-0 top-2/3 border-b border-dashed border-[#E5EAE6]/70" />

            {data.map((item) => {
              const config =
                STATUS_CONFIG[item.label] ?? DEFAULT_STATUS_CONFIG;

              const heightPercent =
                maxJumlah > 0
                  ? (item.jumlah / maxJumlah) * 100
                  : 0;

              const percent =
                totalPresensi > 0
                  ? Math.round((item.jumlah / totalPresensi) * 100)
                  : 0;

              return (
                <div
                  key={item.label}
                  className="group relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <div className="mb-2 flex shrink-0 flex-col items-center">
                    <span
                      className={`text-[11px] font-bold tabular-nums ${config.text}`}
                    >
                      {item.jumlah.toLocaleString("id-ID")}
                    </span>
                    <span className="mt-0.5 text-[9px] tabular-nums text-[#8A948E]">
                      {percent}%
                    </span>
                  </div>

                  <div className="flex w-full flex-1 items-end justify-center">
                    <div className="relative flex h-full w-full max-w-[48px] items-end justify-center overflow-hidden rounded-t-lg bg-[#F5F7F5]">
                      <div
                        className={`w-full rounded-t-lg shadow-2xs transition-all duration-500 ${config.bar} ${config.barHover}`}
                        style={{
                          height: `${heightPercent}%`,
                          minHeight: item.jumlah > 0 ? "6px" : "0px",
                        }}
                        title={`${item.label}: ${item.jumlah.toLocaleString("id-ID")} (${percent}%)`}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex shrink-0 items-center justify-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`}
                    />
                    <span className="truncate text-[10px] font-medium text-[#48534D]">
                      {item.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 border-t border-[#E5EAE6] pt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#78827C]">
                Analisis Kehadiran
              </p>
              <h4 className="mt-0.5 text-xs font-semibold text-[#202824]">
                Kinerja dan Kedisiplinan
              </h4>
            </div>

            <span className="rounded-lg bg-[#E6F2EA] px-2.5 py-1 text-[10px] font-semibold text-[#287A50]">
              {kpi.tingkatKehadiran}% Kehadiran
            </span>
          </div>

          <div className="rounded-xl border border-[#E5EAE6] bg-[#F8FAF8] p-3">
            <div className="mb-2.5 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium text-[#78827C]">
                  Tingkat Partisipasi
                </p>
                <p className="mt-1 text-2xl font-bold leading-none tabular-nums text-[#287A50]">
                  {kpi.tingkatKehadiran}%
                </p>
              </div>

              <p className="text-right text-[9px] leading-4 text-[#78827C]">
                {kpi.totalHadirDanTerlambat.toLocaleString("id-ID")} dari{" "}
                {totalPresensi.toLocaleString("id-ID")}
                <br />
                total presensi
              </p>
            </div>

            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5EAE6]"
              role="img"
              aria-label={`Tingkat kehadiran ${kpi.tingkatKehadiran}%`}
            >
              <div
                className="h-full rounded-full bg-[#287A50] transition-all duration-500"
                style={{ width: `${kpi.tingkatKehadiran}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#E5EAE6] bg-white p-2.5">
              <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6F2EA]">
                <span className="h-2 w-2 rounded-full bg-[#287A50]" />
              </div>
              <p className="text-[9px] font-medium leading-4 text-[#78827C]">
                Hadir
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-[#287A50]">
                {kpi.hadir.toLocaleString("id-ID")}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EAE6] bg-white p-2.5">
              <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
              </div>
              <p className="text-[9px] font-medium leading-4 text-[#78827C]">
                Tepat Waktu
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-blue-600">
                {kpi.rasioTepatWaktu}%
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EAE6] bg-white p-2.5">
              <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
              </div>
              <p className="text-[9px] font-medium leading-4 text-[#78827C]">
                Alpa
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-rose-600">
                {kpi.alpa.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default DashboardAttendanceSummary;
