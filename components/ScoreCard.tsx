import type { AnalysisResult } from "@/lib/types";

function Ringkasan({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex items-baseline gap-1">
      <dt className="text-12 text-baja-sedang">{label}</dt>
      <dd className="angka text-12 font-semibold text-baja">{nilai}</dd>
    </div>
  );
}

export default function ScoreCard({
  result,
  usang = false,
}: {
  result: AnalysisResult | null;
  usang?: boolean;
}) {
  if (!result) {
    return (
      <section className="px-4 py-3" aria-live="polite">
        <p className="text-26 font-bold text-baja">Belum diperiksa</p>
      </section>
    );
  }

  const fail = result.rules.filter((rule) => rule.status === "fail").length;
  const warn = result.rules.filter((rule) => rule.status === "warn").length;

  const bagian: string[] = [];
  if (fail) bagian.push(`${fail} gagal`);
  if (warn) bagian.push(`${warn} peringatan`);

  const vonis =
    result.status === "Siap Terbit"
      ? "Siap terbit"
      : bagian.length
        ? `Belum siap terbit: ${bagian.join(", ")}`
        : "Belum siap terbit";

  return (
    <section className="px-4 py-3" aria-live="polite">
      <p className="text-26 font-bold leading-tight text-baja">{vonis}</p>
      <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        <Ringkasan label="Kata" nilai={result.parsed.wordCount.toLocaleString("id-ID")} />
        <Ringkasan label="H2" nilai={String(result.parsed.h2Count)} />
        <Ringkasan label="H3" nilai={String(result.parsed.h3Count)} />
        <Ringkasan label="Gambar" nilai={String(result.parsed.images.length)} />
      </dl>
      {usang && (
        <p className="mt-1 text-12 text-kuning-teks">Hasil ini dari naskah sebelumnya.</p>
      )}
    </section>
  );
}
