
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import LogoutButton from "./LogoutButton";
import { createClient } from "../../backend/supabase/client";
import { Avatar, BrandLogo, IconButton } from "../common";

type Account = {
  nama: string;
  email: string;
  desa: string | null;
};

const MENU_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="5" height="5" rx="1" />
        <rect x="12" y="3" width="5" height="5" rx="1" />
        <rect x="3" y="12" width="5" height="5" rx="1" />
        <rect x="12" y="12" width="5" height="5" rx="1" />
      </svg>
    ),
  },
  {
    label: "Muda-Mudi",
    href: "/admin/mudamudi",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v1h8v-1zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 16v-1a3 3 0 00-2-2.83M4 12.17A3 3 0 002 15v1h4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Jamaah",
    href: "/admin/jamaah",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <circle cx="10" cy="6" r="3" />
        <path
          d="M4.5 17c.5-3 2.4-4.5 5.5-4.5s5 1.5 5.5 4.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Kegiatan",
    href: "/admin/kegiatan",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="4.5" width="14" height="12" rx="1.5" />
        <path
          d="M6.5 3v3M13.5 3v3M3 8h14"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

const PRESENSI_SUBMENU = [
  {
    label: "Monitoring",
    href: "/admin/presensi/monitoring",
  },
  {
    label: "Rekapitulasi",
    href: "/admin/presensi/rekapitulasi",
  },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-4 w-4 shrink-0 transition-transform duration-300 ${open ? "rotate-180 text-[#65B98A]" : "text-[#78827C]"
        }`}
      aria-hidden="true"
    >
      <path
        d="m5.5 7.5 4.5 4.5 4.5-4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PresensiIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d="M5 3.5h7l3 3v10H5z" strokeLinejoin="round" />
      <path
        d="M12 3.5V7h3M7.5 10h5M7.5 13h5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle cx="10" cy="6.5" r="2.75" />
      <path
        d="M4.5 17c.55-3.05 2.4-4.75 5.5-4.75s4.95 1.7 5.5 4.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MenuLinks({
  collapsed = false,
  onNavigate,
  onInteract,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  onInteract?: () => void;
}) {
  const pathname = usePathname();

  const presensiActive = pathname.startsWith("/admin/presensi");
  const [presensiOpen, setPresensiOpen] = useState(presensiActive);

  useEffect(() => {
    if (presensiActive) {
      setPresensiOpen(true);
    }
  }, [presensiActive]);

  function isActive(href: string) {
    return href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(href);
  }

  const baseItemClass =
    "group relative flex h-10 w-full items-center rounded-xl text-[12px] font-medium transition-[background-color,color] duration-200 ease-out";

  function handleNavigate() {
    onInteract?.();
    onNavigate?.();
  }

  function handlePresensiClick() {
    if (collapsed) {
      onInteract?.();
      setPresensiOpen(true);
      return;
    }

    onInteract?.();
    setPresensiOpen((current) => !current);
  }

  return (
    <div className="space-y-1">
      {MENU_ITEMS.map((item) => {
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={handleNavigate}
            title={collapsed ? item.label : undefined}
            aria-label={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={[
              baseItemClass,
              collapsed ? "justify-center px-0" : "gap-3 px-3",
              active
                ? "bg-[#287A50] text-white"
                : "text-[#A0ABA5] hover:bg-[#262D29] hover:text-white",
            ].join(" ")}
          >
            {item.icon}

            {!collapsed && (
              <span className="min-w-0 truncate">{item.label}</span>
            )}
          </Link>
        );
      })}

      <div className="relative">
        <button
          type="button"
          onClick={handlePresensiClick}
          title={collapsed ? "Presensi" : undefined}
          aria-label={collapsed ? "Presensi" : undefined}
          aria-expanded={presensiOpen}
          aria-controls="admin-presensi-submenu"
          className={[
            baseItemClass,
            collapsed ? "justify-center px-0" : "gap-3 px-3",
            presensiActive
              ? "bg-[#287A50] text-white"
              : "text-[#A0ABA5] hover:bg-[#262D29] hover:text-white",
          ].join(" ")}
        >
          <PresensiIcon />

          {!collapsed && (
            <>
              <span className="flex-1 text-left">Presensi</span>
              <ChevronIcon open={presensiOpen} />
            </>
          )}
        </button>

        {presensiOpen && !collapsed && (
          <div
            id="admin-presensi-submenu"
            className="ml-5 mt-1.5 space-y-1 border-l border-[#262D29] pl-3"
          >
            {PRESENSI_SUBMENU.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleNavigate}
                  className={[
                    "block rounded-lg px-3 py-2 text-[11px] font-medium transition-colors duration-200",
                    active
                      ? "bg-[#287A50] font-semibold text-white"
                      : "text-[#8E9892] hover:bg-[#181C1B] hover:text-white",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function AccountSection({
  account,
  collapsed = false,
  onNavigate,
  onInteract,
}: {
  account: Account;
  collapsed?: boolean;
  onNavigate?: () => void;
  onInteract?: () => void;
}) {
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const profileActive = pathname.startsWith("/admin/profil");

  const accountLabel =
    account.nama.trim() ||
    (account.desa ? `Admin ${account.desa}` : "Admin REDESPA");

  useEffect(() => {
    if (!accountOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountOpen]);

  const handleNavigate = useCallback(() => {
    setAccountOpen(false);
    onInteract?.();
    onNavigate?.();
  }, [onNavigate, onInteract]);

  return (
    <div
      ref={accountRef}
      className={[
        "relative shrink-0 border-t border-[#262D29]",
        collapsed ? "p-2" : "p-3",
      ].join(" ")}
    >
      {!collapsed && (
        <p className="mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6B7570]">
          Akun
        </p>
      )}

      {accountOpen && (
        <div
          className={[
            "absolute z-[60] w-48",
            collapsed
              ? "bottom-2 left-full ml-2"
              : "bottom-3 left-full ml-2",
            "max-md:bottom-full max-md:left-3 max-md:right-3 max-md:mb-2 max-md:ml-0 max-md:w-auto",
          ].join(" ")}
        >
          <div className="overflow-hidden rounded-xl border border-[#333C37] bg-[#262D29] p-1.5 shadow-2xl shadow-black/40">
            <Link
              href="/admin/profil"
              onClick={handleNavigate}
              className={[
                "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium transition-colors",
                profileActive
                  ? "bg-[#287A50] text-white"
                  : "text-[#CAD3CE] hover:bg-[#181C1B] hover:text-white",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                  profileActive
                    ? "bg-white/20 text-white"
                    : "bg-[#181C1B] text-[#78827C] group-hover:text-white",
                ].join(" ")}
              >
                <ProfileIcon />
              </span>

              <span>Profil</span>
            </Link>

            <LogoutButton
              onCloseMenu={() => {
                setAccountOpen(false);
                onNavigate?.();
              }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          onInteract?.();
          setAccountOpen((current) => !current);
        }}
        title={collapsed ? accountLabel : undefined}
        aria-label="Menu akun administrator"
        aria-expanded={accountOpen}
        aria-haspopup="menu"
        className={[
          "group flex w-full items-center rounded-xl text-left transition-colors duration-200",
          collapsed
            ? "mx-auto h-10 w-10 justify-center p-0"
            : "gap-3 px-2.5 py-2.5",
          accountOpen ? "bg-[#262D29]" : "hover:bg-[#262D29]",
        ].join(" ")}
      >
        <Avatar
          name={accountLabel}
          size="sm"
          className="bg-[#287A50] text-white"
        />

        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-white">
                {accountLabel}
              </p>

              <p className="mt-0.5 truncate text-[9px] text-[#8E9892]">
                {account.email || "Akun administrator"}
              </p>
            </div>

            <ChevronIcon open={accountOpen} />
          </>
        )}
      </button>
    </div>
  );
}

function SidebarContent({
  account,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onInteract,
}: {
  account: Account;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onInteract?: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[#181C1B]">
      <div
        className={[
          "flex h-[73px] shrink-0 items-center border-b border-[#262D29] transition-[padding] duration-300",
          collapsed
            ? "justify-center px-2"
            : "justify-between gap-2 px-4",
        ].join(" ")}
      >
        {collapsed ? (
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#287A50] text-sm font-bold text-white"
            aria-label="REDESPA"
            title="REDESPA"
          >
            R
          </div>
        ) : (
          <div className="min-w-0">
            <BrandLogo size="md" variant="dark" />
          </div>
        )}

        {!collapsed && onToggleCollapse && (
          <IconButton
            label="Ciutkan sidebar"
            size="sm"
            variant="ghost"
            onClick={onToggleCollapse}
            className="shrink-0 text-[#8E9892] hover:bg-[#262D29] hover:text-white"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M12.5 4.5 7 10l5.5 5.5M7.5 10h9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
        )}
      </div>

      <nav
        aria-label="Navigasi admin"
        className={[
          "min-h-0 flex-1 overflow-y-auto overflow-x-hidden transition-[padding] duration-300",
          collapsed ? "px-2 py-5" : "px-3 py-5",
        ].join(" ")}
      >
        {!collapsed && (
          <p className="mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6B7570]">
            Menu Utama
          </p>
        )}

        <MenuLinks
          collapsed={collapsed}
          onNavigate={onNavigate}
          onInteract={onInteract}
        />
      </nav>

      <AccountSection
        account={account}
        collapsed={collapsed}
        onNavigate={onNavigate}
        onInteract={onInteract}
      />
    </div>
  );
}

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const [account, setAccount] = useState<Account>({
    nama: "",
    email: "",
    desa: null,
  });

  const isExpanded = isPinnedOpen || isHovered;

  useEffect(() => {
    let mounted = true;

    async function loadAccount() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !mounted) return;

      const { data: profile } = await supabase
        .from("admin_profiles")
        .select("nama, desa")
        .eq("id", user.id)
        .single();

      if (!mounted) return;

      setAccount({
        nama: profile?.nama ?? "",
        email: user.email ?? "",
        desa: profile?.desa ?? null,
      });
    }

    loadAccount();

    return () => {
      mounted = false;
    };
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const pinSidebarOpen = useCallback(() => {
    setIsPinnedOpen(true);
    setIsHovered(false);
  }, []);

  const collapseSidebar = useCallback(() => {
    setIsPinnedOpen(false);
    setIsHovered(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <>
      {/* MOBILE TOP BAR */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[#262D29] bg-[#181C1B] px-4 md:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <IconButton
            label="Buka menu navigasi"
            size="sm"
            variant="ghost"
            onClick={() => setIsOpen(true)}
            className="text-white hover:bg-[#262D29]"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"
                strokeLinecap="round"
              />
            </svg>
          </IconButton>

          <BrandLogo size="sm" variant="dark" />
        </div>
      </header>

      {/* DESKTOP SIDEBAR */}
      <aside
        aria-label="Sidebar administrator"
        className={[
          "sticky top-0 hidden h-screen shrink-0 overflow-visible border-r border-[#262D29] bg-[#181C1B] md:block",
          "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isPinnedOpen ? "w-60" : "w-14",
        ].join(" ")}
      >
        <div
          onMouseEnter={() => {
            if (!isPinnedOpen) {
              setIsHovered(true);
            }
          }}
          onMouseLeave={() => {
            if (!isPinnedOpen) {
              setIsHovered(false);
            }
          }}
          className={[
            "top-0 h-full overflow-visible",
            "transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isPinnedOpen
              ? "relative w-60"
              : isHovered
                ? "absolute left-0 z-50 w-60 shadow-[12px_0_32px_rgba(0,0,0,0.28)]"
                : "absolute left-0 w-14",
          ].join(" ")}
        >
          <SidebarContent
            account={account}
            collapsed={!isExpanded}
            onToggleCollapse={isPinnedOpen ? collapseSidebar : undefined}
            onInteract={pinSidebarOpen}
          />
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi admin"
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#181C1B] shadow-2xl"
          >
            <div className="flex h-[73px] shrink-0 items-center justify-between border-b border-[#262D29] px-4">
              <BrandLogo size="md" variant="dark" />

              <IconButton
                label="Tutup menu"
                size="sm"
                variant="ghost"
                onClick={closeMobileMenu}
                className="text-[#8E9892] hover:bg-[#262D29] hover:text-white"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    d="m5 5 10 10M15 5 5 15"
                    strokeLinecap="round"
                  />
                </svg>
              </IconButton>
            </div>

            <nav
              aria-label="Navigasi admin"
              className="min-h-0 flex-1 overflow-y-auto px-3 py-5"
            >
              <p className="mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6B7570]">
                Menu Utama
              </p>

              <MenuLinks onNavigate={closeMobileMenu} />
            </nav>

            <AccountSection
              account={account}
              onNavigate={closeMobileMenu}
            />
          </aside>
        </div>
      )}
    </>
  );
}
