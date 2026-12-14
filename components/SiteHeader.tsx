import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-black text-white">
            RM
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-slate-900">Pengecek Artikel</span>
            <span className="block text-xs text-slate-500">
              Standar Konten Artikel Pendukung (Produk)
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Pengecekan
          </Link>
          <Link
            href="/validasi"
            className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Validasi Mesin
          </Link>
        </nav>
      </div>
    </header>
  );
}
