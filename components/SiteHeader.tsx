"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useChecker } from "./checker-context";
import { STANDARDS } from "./standards";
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  const disabled = !result;

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildReportText(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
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
      <header className="no-print flex h-12 shrink-0 items-center border-b border-baja bg-baja text-lembar">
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
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10"
            >
              Acuan standar
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={disabled}
              title={disabled ? "Periksa artikel dulu" : undefined}
              className="rounded-kontrol px-2 py-1 text-12 font-medium text-lembar transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? "Tersalin" : "Salin laporan"}
            </button>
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
        </div>
      </header>

      <dialog
        ref={dialogRef}
        className="m-auto max-h-[80dvh] w-[min(880px,92vw)] overflow-auto border border-garis bg-lembar p-0 text-baja backdrop:bg-baja/50"
        aria-labelledby="acuan-standar-judul"
      >
        <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-garis bg-lembar px-4 py-3">
          <h2 id="acuan-standar-judul" className="text-16 font-semibold">
            Acuan 13 poin standar
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-kontrol border border-garis px-2 py-1 text-12 font-medium text-baja hover:bg-rangka"
          >
            Tutup
          </button>
        </div>
        <table className="w-full text-left text-13">
          <thead className="bg-rangka text-baja">
            <tr>
              <th className="w-12 px-4 py-2 font-semibold">No</th>
              <th className="w-56 px-4 py-2 font-semibold">Bagian</th>
              <th className="px-4 py-2 font-semibold">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {STANDARDS.map((item) => (
              <tr key={item.no} className="border-t border-garis">
                <td className="angka px-4 py-2 font-semibold text-baja-sedang">{item.no}</td>
                <td className="px-4 py-2 font-medium text-baja">{item.bagian}</td>
                <td className="px-4 py-2 text-baja-sedang">{item.keterangan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </dialog>
    </>
  );
}
