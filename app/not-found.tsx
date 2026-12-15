import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-rangka px-4 py-12">
      <div className="w-full max-w-md border border-garis bg-lembar p-6 text-baja">
        <h1 className="text-18 font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-13 text-baja-sedang">
          Alamat yang dibuka tidak tersedia di aplikasi Pengecek Artikel.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-9 items-center rounded-kontrol bg-baja px-4 text-13 font-semibold text-lembar transition hover:bg-baja/90"
        >
          Kembali ke Pengecekan
        </Link>
      </div>
    </main>
  );
}
