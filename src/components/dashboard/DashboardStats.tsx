
import React, { type ReactNode } from "react";
import { StatCard } from "../common";

type StatItemProps = {
  label: string;
  value: number;
  description: string;
  variant: "teal" | "emerald" | "amber" | "dark";
  icon: ReactNode;
};

const STAT_STYLES = {
  teal: {
    dot: "bg-[#287A50]",
    icon: "border-[#65B98A]/30 bg-[#E6F2EA] text-[#287A50]",
  },
  emerald: {
    dot: "bg-emerald-600",
    icon: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  amber: {
    dot: "bg-amber-500",
    icon: "border-amber-200 bg-amber-50 text-amber-700",
  },
  dark: {
    dot: "bg-[#262D29]",
    icon: "border-[#E5EAE6] bg-[#F0F4F1] text-[#202824]",
  },
} as const;

function StatCardItem({
  label,
  value,
  description,
  variant,
  icon,
}: StatItemProps) {
  const current = STAT_STYLES[variant];

  return (
    <StatCard
      label={label}
      value={value.toLocaleString("id-ID")}
      description={description}
      size="sm"
      icon={
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-lg border ${current.icon} [&>svg]:h-3.5 [&>svg]:w-3.5`}
        >
          {icon}
        </div>
      }
      className="h-full rounded-2xl p-3 shadow-2xs transition-colors hover:border-[#65B98A]/40 hover:shadow-xs sm:p-3.5"
    />
  );
}

export type DashboardStatsProps = {
  totalKegiatan: number;
  totalPresensi: number;
  presensiHariIni: number;
  kegiatanAktif: number;
  totalAnggota?: number;
};

export function DashboardStats({
  totalKegiatan,
  presensiHariIni,
  kegiatanAktif,
  totalPresensi,
}: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      <StatCardItem
        label="Presensi Hari Ini"
        value={presensiHariIni}
        description="Kehadiran hari ini"
        variant="emerald"
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        }
      />

      <StatCardItem
        label="Kegiatan Aktif"
        value={kegiatanAktif}
        description="Jendela buka presensi"
        variant="amber"
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        }
      />

      <StatCardItem
        label="Total Kegiatan"
        value={totalKegiatan}
        description="Seluruh agenda terdaftar"
        variant="dark"
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        }
      />

      <StatCardItem
        label="Total Presensi"
        value={totalPresensi}
        description="Akumulasi kehadiran"
        variant="teal"
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect x="8" y="2" width="8" height="4" rx="1" />
          </svg>
        }
      />
    </div>
  );
}

export default DashboardStats;
