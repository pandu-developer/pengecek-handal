"use client";

import { useChecker } from "./checker-context";

function angka(nilai: number): string {
  return nilai.toLocaleString("id-ID");
}

export default function StatusBar() {
  const { result } = useChecker();
  const parsed = result?.parsed ?? null;

  const waktu = result
    ? new Date(result.checkedAt).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

  const sel: Array<{ label: string; nilai: string; kelas?: string }> = [
    {
      label: "Kata",
      nilai: parsed ? angka(parsed.wordCount) : "-",
    },
    {
      label: "H2",
      nilai: parsed ? String(parsed.h2Count) : "-",
      kelas: "hidden sm:flex",
    },
    {
      label: "H3",
      nilai: parsed ? String(parsed.h3Count) : "-",
      kelas: "hidden sm:flex",
    },
    {
      label: "Gambar",
      nilai: parsed ? String(parsed.images.length) : "-",
    },
    {
      label: "Video",
      nilai: parsed ? String(parsed.videoCount) : "-",
      kelas: "hidden sm:flex",
    },
  ];

  return (
    <footer className="no-print flex h-7 shrink-0 items-stretch border-t border-baja bg-lembar text-12 text-baja">
      <dl className="flex min-w-0 flex-1 items-stretch" aria-label="Ringkasan artikel">
        {sel.map((item) => (
          <div
            key={item.label}
            className={`min-w-0 items-center gap-1.5 border-r border-garis px-3 ${
              item.kelas ?? "flex"
            }`}
          >
            <dt className="text-baja-sedang">{item.label}</dt>
            <dd className="angka font-semibold text-baja">{item.nilai}</dd>
          </div>
        ))}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 border-l border-garis px-3">
          <dt className="text-baja-sedang">Diperiksa</dt>
          <dd className="angka font-semibold text-baja">{waktu}</dd>
        </div>
      </dl>
    </footer>
  );
}
