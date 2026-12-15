"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useChecker } from "./checker-context";
import StandardDialog from "./StandardDialog";
import { buildReportText, downloadTextFile } from "@/lib/report";

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`border-b-2 px-2 py-1 text-13 font-medium transition ${
        active
          ? "border-merah-rm-terang text-lembar"
          : "border-transparent text-rangka hover:text-lembar"
      }`}
    >
      {children}
    </Link>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const { result, usang } = useChecker();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const disabled = !result;

  async function handleCopy() {
    if (!result) return;
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(buildReportText(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  function handleDownload() {
    if (!result) return;
    const stamp = new Date(result.checkedAt).toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadTextFile(`laporan-pengecekan-${stamp}.txt`, buildReportText(result));
  }

  function handlePrint() {
    if (!result) return;
    window.print();
  }

  return (
    <>
      <header className="no-print relative flex h-11 shrink-0 items-center border-b border-baja bg-baja text-lembar md:h-12">
        <div className="flex w-full items-center gap-4 px-3 lg:px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-kontrol bg-merah-rm text-12 font-bold text-lembar">
              RM
            </span>
            <span className="text-14 font-semibold">Pengecek Artikel</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            <NavLink href="/" active={pathname === "/"}>
              Pengecekan
            </NavLink>
            <NavLink href="/validasi" active={pathname.startsWith("/validasi")}>
              Validasi Mesin
            </NavLink>
          </nav>

          <div className="ml-auto hidden items-center gap-1 lg:flex">
            {result && usang && (
              <span
                className="mr-1 text-12 font-medium text-kuning-aman"
                title="Naskah atau data berubah setelah pemeriksaan terakhir."
              >
                Hasil usang
              </span>
            )}
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setDialogOpen(true)}
              className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10"
            >
              Acuan standar
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={handleCopy}
                disabled={disabled}
                title={disabled ? "Periksa artikel dulu" : undefined}
                className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? "Tersalin" : "Salin laporan"}
              </button>
              {copyError && (
                <p
                  role="alert"
                  className="absolute right-0 top-full z-20 mt-1 w-48 border border-garis bg-lembar px-2 py-1 text-12 text-merah-rm"
                >
                  Salin gagal. Pakai Unduh .txt.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleDownload}
              disabled={disabled}
              title={disabled ? "Periksa artikel dulu" : undefined}
              className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Unduh .txt
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={disabled}
              title={disabled ? "Periksa artikel dulu" : undefined}
              className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Cetak
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Menu"
            className="ml-auto flex min-h-[40px] items-center rounded-kontrol px-3 text-13 font-medium text-lembar hover:bg-white/10 lg:hidden"
          >
            Menu
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="absolute right-3 top-full z-40 mt-1 w-56 border border-garis bg-lembar py-1 text-baja shadow-[0_8px_24px_rgba(30,41,59,0.2)] lg:hidden">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[40px] items-center px-3 text-13 font-medium hover:bg-rangka"
            >
              Pengecekan
            </Link>
            <Link
              href="/validasi"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[40px] items-center px-3 text-13 font-medium hover:bg-rangka"
            >
              Validasi Mesin
            </Link>
            <div className="my-1 border-t border-garis" />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setDialogOpen(true);
              }}
              className="flex min-h-[40px] w-full items-center px-3 text-left text-13 font-medium hover:bg-rangka"
            >
              Acuan standar
            </button>
            <button
              type="button"
              onClick={() => {
                handleCopy();
                setMobileMenuOpen(false);
              }}
              disabled={disabled}
              className="flex min-h-[40px] w-full items-center px-3 text-left text-13 font-medium hover:bg-rangka disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? "Tersalin" : "Salin laporan"}
            </button>
            <button
              type="button"
              onClick={() => {
                handleDownload();
                setMobileMenuOpen(false);
              }}
              disabled={disabled}
              className="flex min-h-[40px] w-full items-center px-3 text-left text-13 font-medium hover:bg-rangka disabled:cursor-not-allowed disabled:opacity-40"
            >
              Unduh .txt
            </button>
            <button
              type="button"
              onClick={() => {
                handlePrint();
                setMobileMenuOpen(false);
              }}
              disabled={disabled}
              className="flex min-h-[40px] w-full items-center px-3 text-left text-13 font-medium hover:bg-rangka disabled:cursor-not-allowed disabled:opacity-40"
            >
              Cetak
            </button>
          </div>
        )}
      </header>

      <StandardDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        returnFocusTo={triggerRef}
      />
    </>
  );
}
