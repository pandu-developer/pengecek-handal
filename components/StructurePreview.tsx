import StatusBadge from "./StatusBadge";
import { getModeConfig } from "@/lib/standards";
import type { AnalysisResult } from "@/lib/types";

function JumlahParagraf({
  jumlah,
  min,
  max,
}: {
  jumlah: number;
  min: number;
  max?: number;
}) {
  const ok = jumlah >= min && (typeof max !== "number" || jumlah <= max);
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      {!ok && <StatusBadge status="warn" ukuran="sm" tampilkanKata={false} />}
      <span className={`angka text-12 ${ok ? "text-baja-sedang" : "text-kuning-teks"}`}>
        {jumlah}
      </span>
    </span>
  );
}

export default function StructurePreview({ result }: { result: AnalysisResult }) {
  const { parsed } = result;
  const h2Sections = parsed.sections.filter((section) => section.level === 2);
  const { min: minParagraf, max: maxParagraf } =
    getModeConfig(result.mode).standard.paragraphPerSection;

  return (
    <section className="px-4 py-3">
      {parsed.inferredHeadings && (
        <p className="mb-2 border-l-2 border-kuning-aman pl-2 text-12 text-kuning-teks">
          Heading tidak terdeteksi dari tag HTML, jadi ditebak dari baris yang seluruhnya tebal.
          Paste ulang dari Google Docs/Word atau tulis heading dengan markdown (## dan ###).
        </p>
      )}

      <ol className="border-t border-garis">
        {h2Sections.map((section, index) => {
          const jumlah = section.paragraphs.length;
          return (
            <li key={`${section.heading}-${index}`} className="border-b border-garis py-1.5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="angka w-4 shrink-0 text-12 font-semibold text-baja-sedang">
                    {index + 1}
                  </span>
                  <span className="truncate text-13 font-semibold text-baja">
                    {section.heading}
                  </span>
                </span>
                <JumlahParagraf jumlah={jumlah} min={minParagraf} max={maxParagraf} />
              </div>

              {parsed.sections
                .filter(
                  (child) =>
                    child.level === 3 && child.level2Parent === section.heading,
                )
                .map((child, childIndex) => {
                  const jumlahAnak = child.paragraphs.length;
                  return (
                    <div
                      key={`${child.heading}-${childIndex}`}
                      className="mt-1 flex items-center justify-between gap-3 pl-6"
                    >
                      <span className="min-w-0 truncate text-12 text-baja-sedang">
                        {child.heading}
                      </span>
                      <JumlahParagraf
                        jumlah={jumlahAnak}
                        min={minParagraf}
                        max={maxParagraf}
                      />
                    </div>
                  );
                })}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
