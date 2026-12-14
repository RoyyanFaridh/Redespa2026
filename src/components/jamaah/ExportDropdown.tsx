
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "../common";
import {
  UploadIcon,
  DownloadIcon,
  QRCodeIcon,
  ChevronDownIcon,
} from "../common/icons";

type Props = {
  onExportData: () => void;
  onExportQR: () => void;
  isExportingQR?: boolean;
};

export default function ExportDropdown({
  onExportData,
  onExportQR,
  isExportingQR = false,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative inline-block h-10 w-10 shrink-0 text-left md:h-auto md:w-auto"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="!h-10 !w-10 !min-w-0 !shrink-0 !justify-center !gap-0 !px-0 md:!h-9 md:!w-auto md:!gap-2 md:!px-3"
        onClick={() => !isExportingQR && setIsOpen((prev) => !prev)}
        disabled={isExportingQR}
        isLoading={isExportingQR}
        aria-label="Export data atau QR Code"
        title="Export data atau QR Code"
        aria-haspopup="true"
        aria-expanded={isOpen}
        leftIcon={
          <span className="flex h-4 w-4 shrink-0 items-center justify-center">
            <UploadIcon className="!h-4 !w-4" />
          </span>
        }
        rightIcon={
          <ChevronDownIcon
            className={`hidden h-3 w-3 shrink-0 text-[#78827C] transition-transform duration-200 md:block ${isOpen ? "rotate-180 text-[#287A50]" : ""
              }`}
          />
        }
      >
        <span className="hidden md:inline">Export</span>
      </Button>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 z-50 mt-1.5 w-44 origin-top-right rounded-2xl border border-[#E5EAE6] bg-white p-1.5 shadow-lg shadow-black/5 ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95 duration-100"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onExportData();
            }}
            className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#202824] transition hover:bg-[#E6F2EA] hover:text-[#287A50]"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5F7F5] text-[#78827C] transition-colors group-hover:bg-[#D8EEDF] group-hover:text-[#287A50]">
              <DownloadIcon className="h-3.5 w-3.5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold leading-tight">Data</p>
              <p className="truncate text-[10px] font-normal text-[#78827C] group-hover:text-[#287A50]/80">
                Format Excel (.xlsx)
              </p>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onExportQR();
            }}
            className="group mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#202824] transition hover:bg-[#E6F2EA] hover:text-[#287A50]"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5F7F5] text-[#78827C] transition-colors group-hover:bg-[#D8EEDF] group-hover:text-[#287A50]">
              <QRCodeIcon className="h-3.5 w-3.5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold leading-tight">QR</p>
              <p className="truncate text-[10px] font-normal text-[#78827C] group-hover:text-[#287A50]/80">
                Batch ZIP (.png)
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
