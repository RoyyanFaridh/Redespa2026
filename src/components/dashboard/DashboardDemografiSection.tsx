
"use client";

import React, { useState } from "react";
import type {
  KelompokStat,
  KelasStat,
} from "../../backend/admin/dashboard-actions";
import {
  Button,
  Card,
  CardBody,
  Modal,
} from "../common";

type Props = {
  jamaahStats: {
    total: number;
    lakiLaki: number;
    perempuan: number;
    kelompokDistribusi: KelompokStat[];
  };
  mudamudiStats: {
    total: number;
    lakiLaki: number;
    perempuan: number;
    kelompokDistribusi: KelompokStat[];
    kelasDistribusi: KelasStat[];
  };
};

type DemografiDetailDialogProps = {
  title: string;
  total: number;
  kelompokDistribusi: KelompokStat[];
  kelasDistribusi?: KelasStat[];
  onClose: () => void;
};

type DemografiCardProps = {
  title: string;
  description: string;
  total: number;
  lakiLaki: number;
  perempuan: number;
  kelompokDistribusi: KelompokStat[];
  kelasDistribusi?: KelasStat[];
};

type DistributionItem = {
  label: string;
  jumlah: number;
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

function getHighestItem<T extends { jumlah: number }>(
  data: T[],
): T | null {
  if (data.length === 0) return null;

  return data.reduce((highest, current) =>
    current.jumlah > highest.jumlah ? current : highest,
  );
}

function DistributionList({
  title,
  data,
  total,
}: {
  title: string;
  data: DistributionItem[];
  total: number;
}) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#DCE5DE] bg-[#F8FAF8] px-4 py-6 text-center">
        <p className="text-[11px] font-medium text-[#536057]">
          Belum ada data
        </p>
        <p className="mt-1 text-[10px] text-[#8A948E]">
          Distribusi {title.toLowerCase()} belum tersedia.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[11px] font-semibold text-[#202824]">
          {title}
        </h4>

        <span className="shrink-0 text-[10px] text-[#8A948E]">
          {data.length} kategori
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
        {data.map((item) => {
          const percentage =
            total > 0
              ? Math.round((item.jumlah / total) * 100)
              : 0;

          const color =
            KELOMPOK_COLOR_MAP[item.label] ?? DEFAULT_COLOR;

          return (
            <Card
              key={item.label}
              className="min-w-0 rounded-xl shadow-none transition hover:border-[#65B98A]/50 hover:bg-[#FAFCFA]"
            >
              <CardBody className="p-3">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${color}`}
                    aria-hidden="true"
                  />

                  <span className="truncate text-[10px] font-medium text-[#536057] sm:text-[11px]">
                    {item.label}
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
    </div>
  );
}

function DemografiDetailDialog({
  title,
  total,
  kelompokDistribusi,
  kelasDistribusi,
  onClose,
}: DemografiDetailDialogProps) {
  const kelompokData: DistributionItem[] =
    kelompokDistribusi.map((item) => ({
      label: item.kelompok,
      jumlah: item.jumlah,
    }));

  const kelasData: DistributionItem[] | undefined =
    kelasDistribusi?.map((item) => ({
      label: item.kelas,
      jumlah: item.jumlah,
    }));

  return (
    <Modal
      title={`Detail ${title}`}
      subtitle="Rincian distribusi anggota berdasarkan wilayah dan kategori."
      size="md"
      onClose={onClose}
      footer={
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onClose}
        >
          Tutup
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-[#F5F9F6] p-3.5">
          <p className="text-[10px] font-medium text-[#78827C]">
            Total Anggota
          </p>

          <p className="mt-1 text-2xl font-bold leading-none tracking-tight text-[#287A50]">
            {total.toLocaleString("id-ID")}
          </p>
        </div>

        <DistributionList
          title="Distribusi Kelompok"
          data={kelompokData}
          total={total}
        />

        {kelasData && (
          <>
            <div className="border-t border-[#E5EAE6]" />

            <DistributionList
              title="Distribusi Kelas"
              data={kelasData}
              total={total}
            />
          </>
        )}
      </div>
    </Modal>
  );
}

function DemografiCard({
  title,
  description,
  total,
  lakiLaki,
  perempuan,
  kelompokDistribusi,
  kelasDistribusi,
}: DemografiCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const totalGender = lakiLaki + perempuan;

  const persenLaki =
    totalGender > 0
      ? Math.round((lakiLaki / totalGender) * 100)
      : 0;

  const persenPerempuan =
    totalGender > 0 ? 100 - persenLaki : 0;

  const kelompokTerbanyak = getHighestItem(kelompokDistribusi);

  const kelasTerbanyak = kelasDistribusi
    ? getHighestItem(kelasDistribusi)
    : null;

  return (
    <>
      <Card className="min-w-0 rounded-2xl shadow-2xs transition hover:border-[#65B98A]/30">
        <CardBody className="p-0">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-xs font-semibold text-[#202824]">
                {title}
              </h3>

              <p className="mt-0.5 text-[10px] text-[#78827C]">
                {description}
              </p>
            </div>

            <span className="shrink-0 rounded-lg bg-[#E6F2EA] px-2 py-1 text-[10px] font-semibold text-[#287A50]">
              {kelompokDistribusi.length} Kelompok
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] text-[#78827C]">
                Total Anggota
              </p>

              <p className="mt-0.5 text-2xl font-bold leading-none tracking-tight text-[#287A50]">
                {total.toLocaleString("id-ID")}
              </p>
            </div>

            <div className="text-right text-[10px] leading-5">
              <p className="text-blue-600">
                Laki-laki{" "}
                <span className="font-semibold tabular-nums">
                  {lakiLaki.toLocaleString("id-ID")}
                </span>
              </p>

              <p className="text-pink-600">
                Perempuan{" "}
                <span className="font-semibold tabular-nums">
                  {perempuan.toLocaleString("id-ID")}
                </span>
              </p>
            </div>
          </div>

          <div
            className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[#F0F3F0]"
            role="img"
            aria-label={`Komposisi gender: ${persenLaki}% laki-laki dan ${persenPerempuan}% perempuan`}
          >
            <div
              className="bg-blue-500 transition-[width] duration-300"
              style={{ width: `${persenLaki}%` }}
            />

            <div
              className="bg-pink-400 transition-[width] duration-300"
              style={{ width: `${persenPerempuan}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#E5EAE6] pt-2.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="text-[10px] text-[#78827C]">
                Kelompok terbanyak
              </span>

              <span className="truncate text-[10px] font-semibold text-[#202824]">
                {kelompokTerbanyak?.kelompok ?? "-"}
              </span>
            </div>

            {kelasDistribusi && (
              <>
                <span className="hidden h-3 w-px bg-[#E5EAE6] sm:block" />

                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="text-[10px] text-[#78827C]">
                    Kelas terbanyak
                  </span>

                  <span className="truncate text-[10px] font-semibold text-[#202824]">
                    {kelasTerbanyak?.kelas ?? "-"}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="mt-3 flex justify-end border-t border-[#E5EAE6] pt-2.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              rightIcon={
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    d="M4 10h12m-5-5 5 5-5 5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
              onClick={() => setIsDetailOpen(true)}
              aria-haspopup="dialog"
              className="px-2.5 py-1.5 text-[10px] font-semibold text-[#287A50] hover:bg-[#E6F2EA] hover:text-[#287A50]"
            >
              Lihat Detail
            </Button>
          </div>
        </CardBody>
      </Card>

      {isDetailOpen && (
        <DemografiDetailDialog
          title={title}
          total={total}
          kelompokDistribusi={kelompokDistribusi}
          kelasDistribusi={kelasDistribusi}
          onClose={() => setIsDetailOpen(false)}
        />
      )}
    </>
  );
}

export function DashboardDemografiSection({
  jamaahStats,
  mudamudiStats,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:gap-3.5 lg:grid-cols-2">
      <DemografiCard
        title="Data Jamaah"
        description="Warga Jamaah Desa Pandak"
        total={jamaahStats.total}
        lakiLaki={jamaahStats.lakiLaki}
        perempuan={jamaahStats.perempuan}
        kelompokDistribusi={jamaahStats.kelompokDistribusi}
      />

      <DemografiCard
        title="Data Muda-Mudi"
        description="Generasi Penerus Desa Pandak"
        total={mudamudiStats.total}
        lakiLaki={mudamudiStats.lakiLaki}
        perempuan={mudamudiStats.perempuan}
        kelompokDistribusi={mudamudiStats.kelompokDistribusi}
        kelasDistribusi={mudamudiStats.kelasDistribusi}
      />
    </div>
  );
}

export default DashboardDemografiSection;
