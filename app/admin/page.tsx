
import React from "react";
import { getDashboardData } from "../../src/backend/admin/dashboard-actions";
import { PageHeader, PageContainer } from "../../src/components/common";
import {
  DashboardStats,
  DashboardQuickActions,
  DashboardAttendanceSummary,
  DashboardUpcomingEvents,
  DashboardTodayStatus,
  DashboardDemografiSection,
} from "../../src/components/dashboard";

export default async function AdminPage() {
  const data = await getDashboardData();

  const todayFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <PageContainer className="w-full max-w-none">
      <PageHeader
        eyebrow="REDESPA"
        title="Ringkasan Dashboard"
        description={`Selamat datang, ${data.adminNama}. Pantau data Jamaah, Muda-Mudi, kegiatan, dan presensi Desa Pandak.`}
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-[#E5EAE6] bg-white px-3 py-2 shadow-2xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EA] text-[#287A50]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              >
                <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
                <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17" />
                <path d="M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" />
              </svg>
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-4 text-[#78827C]">
                Hari ini
              </p>
              <p className="whitespace-nowrap text-xs font-semibold leading-4 text-[#202824]">
                {todayFormatted}
              </p>
            </div>
          </div>
        }
      />

      {data.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs leading-5 text-rose-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5m0 3h.01" />
          </svg>
          <span>
            Gagal memuat sebagian data dashboard. Silakan periksa koneksi
            database: {data.error}
          </span>
        </div>
      )}

      <DashboardStats
        totalKegiatan={data.totalKegiatan}
        totalPresensi={data.totalPresensi}
        presensiHariIni={data.presensiHariIni}
        kegiatanAktif={data.kegiatanAktif}
      />

      <DashboardQuickActions />

      <div className="grid grid-cols-1 items-stretch gap-3 lg:min-h-[calc(100vh-22rem)] lg:grid-cols-12 lg:gap-3.5">
        <div className="flex min-w-0 lg:col-span-7">
          <div className="w-full [&>*]:h-full">
            <DashboardAttendanceSummary
              data={data.statusDistribusi}
              totalPresensi={data.totalPresensi}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5 lg:gap-3.5">
          <DashboardDemografiSection
            jamaahStats={data.jamaahStats}
            mudamudiStats={data.mudamudiStats}
          />

          <section className="rounded-2xl border border-[#E5EAE6] bg-white p-3.5 shadow-2xs transition hover:border-[#65B98A]/30 sm:p-4">
            <DashboardTodayStatus
              presensiHariIni={data.presensiHariIni}
              kegiatanAktif={data.kegiatanAktif}
              kegiatanTerdekat={data.kegiatanTerdekat}
            />
          </section>

          <section className="flex flex-1 flex-col rounded-2xl border border-[#E5EAE6] bg-white p-3.5 shadow-2xs transition hover:border-[#65B98A]/30 sm:p-4">
            <div className="flex-1 [&>*]:h-full">
              <DashboardUpcomingEvents
                kegiatan={data.kegiatanTerdekat}
                kegiatanAktif={data.kegiatanAktif}
                presensiHariIni={data.presensiHariIni}
              />
            </div>
          </section>
        </div>
      </div>
    </PageContainer>
  );
}
