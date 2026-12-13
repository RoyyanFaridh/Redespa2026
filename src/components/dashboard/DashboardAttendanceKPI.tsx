
"use client";

import { useMemo } from "react";
import type { StatusPresensiStat } from "../../backend/admin/dashboard-actions";
import { Card, CardBody } from "../common";

type Props = {
  data: StatusPresensiStat[];
  totalPresensi: number;
};

export function DashboardAttendanceKPI({
  data,
  totalPresensi,
}: Props) {
  const stats = useMemo(() => {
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
    <Card className="shadow-2xs">
      <CardBody className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#78827C]">
              Analisis Kehadiran
            </p>
            <h3 className="mt-0.5 text-xs font-semibold text-[#202824]">
              Kinerja dan Kedisiplinan
            </h3>
          </div>

          <div className="rounded-lg bg-[#E6F2EA] px-2.5 py-1 text-[10px] font-semibold text-[#287A50]">
            {stats.tingkatKehadiran}% Kehadiran
          </div>
        </div>

        <div className="rounded-xl border border-[#E5EAE6] bg-[#F8FAF8] p-3.5">
          <div className="mb-2.5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-medium text-[#78827C]">
                Tingkat Partisipasi
              </p>
              <p className="mt-1 text-2xl font-bold leading-none tabular-nums text-[#287A50]">
                {stats.tingkatKehadiran}%
              </p>
            </div>

            <p className="text-right text-[9px] leading-4 text-[#78827C]">
              {stats.totalHadirDanTerlambat.toLocaleString("id-ID")} dari{" "}
              {totalPresensi.toLocaleString("id-ID")}
              <br />
              total presensi
            </p>
          </div>

          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5EAE6]"
            role="img"
            aria-label={`Tingkat kehadiran ${stats.tingkatKehadiran}%`}
          >
            <div
              className="h-full rounded-full bg-[#287A50] transition-all duration-500"
              style={{ width: `${stats.tingkatKehadiran}%` }}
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
              {stats.hadir.toLocaleString("id-ID")}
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
              {stats.rasioTepatWaktu}%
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
              {stats.alpa.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default DashboardAttendanceKPI;
