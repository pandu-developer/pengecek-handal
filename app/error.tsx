"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-rangka px-4 py-12">
      <div className="w-full max-w-md border border-garis bg-lembar p-6 text-baja">
        <h1 className="text-18 font-bold">Terjadi kesalahan</h1>
        <p className="mt-2 text-13 text-baja-sedang">
          Halaman gagal dimuat atau mengalami gangguan saat memproses data.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex h-9 items-center rounded-kontrol bg-baja px-4 text-13 font-semibold text-lembar transition hover:bg-baja/90"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}
