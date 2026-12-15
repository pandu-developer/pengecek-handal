import type { AnalysisResult } from "@/lib/types";

export default function StructurePreview({ result }: { result: AnalysisResult }) {
  const { parsed } = result;
  const h2Sections = parsed.sections.filter((section) => section.level === 2);

  return (
    <section className="px-4 py-3">
      <h2 className="text-14 font-semibold text-baja">Struktur artikel</h2>
      <p className="mt-0.5 text-12 text-baja-sedang">
        Periksa bagian ini bila hasil terasa janggal — biasanya masalahnya ada pada format paste.
      </p>

      {parsed.inferredHeadings && (
        <p className="mt-2 border-l-2 border-kuning-aman pl-2 text-12 text-kuning-teks">
          Heading tidak terdeteksi dari tag HTML, jadi ditebak dari baris yang seluruhnya tebal. Paste ulang
          dari Google Docs/Word atau tulis heading dengan markdown (## dan ###).
        </p>
      )}

      <dl className="mt-2 grid grid-cols-2 gap-x-4 text-12">
        <div className="flex items-baseline justify-between gap-2 border-b border-garis py-1">
          <dt className="text-baja-sedang">Kata (prosa)</dt>
          <dd className="angka font-semibold text-baja">
            {parsed.wordCount.toLocaleString("id-ID")}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-b border-garis py-1">
          <dt className="text-baja-sedang">Heading 2</dt>
          <dd className="angka font-semibold text-baja">{parsed.h2Count}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-b border-garis py-1">
          <dt className="text-baja-sedang">Heading 3</dt>
          <dd className="angka font-semibold text-baja">{parsed.h3Count}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-b border-garis py-1">
          <dt className="text-baja-sedang">Video YouTube</dt>
          <dd className="angka font-semibold text-baja">
            {parsed.videoCount > 0 ? parsed.videoCount : "—"}
          </dd>
        </div>
      </dl>

      <details className="mt-3">
        <summary className="cursor-pointer text-12 font-semibold text-baja">
          Lihat {h2Sections.length} heading H2 dan jumlah paragrafnya
        </summary>
        <ol className="mt-2 border-t border-garis">
          {h2Sections.map((section, index) => {
            const count = section.paragraphs.length;
            const ok = count >= 2 && count <= 3;
            return (
              <li key={`${section.heading}-${index}`} className="border-b border-garis py-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-12 font-semibold text-baja">
                    {index + 1}. {section.heading}
                  </span>
                  <span
                    className={`angka shrink-0 text-12 font-semibold ${
                      ok ? "text-hijau-lampu" : "text-kuning-teks"
                    }`}
                  >
                    {count} paragraf
                  </span>
                </div>
                {parsed.sections
                  .filter(
                    (child) => child.level === 3 && child.level2Parent === section.heading,
                  )
                  .map((child, childIndex) => {
                    const childCount = child.paragraphs.length;
                    const childOk = childCount >= 2 && childCount <= 3;
                    return (
                      <div
                        key={`${child.heading}-${childIndex}`}
                        className="mt-1 flex items-start justify-between gap-2 pl-3"
                      >
                        <span className="text-12 text-baja-sedang">{child.heading}</span>
                        <span
                          className={`angka shrink-0 text-12 ${
                            childOk ? "text-hijau-lampu" : "text-kuning-teks"
                          }`}
                        >
                          {childCount} paragraf
                        </span>
                      </div>
                    );
                  })}
              </li>
            );
          })}
        </ol>
      </details>
    </section>
  );
}
