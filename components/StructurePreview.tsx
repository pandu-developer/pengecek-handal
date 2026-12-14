import type { AnalysisResult } from "@/lib/types";

export default function StructurePreview({ result }: { result: AnalysisResult }) {
  const { parsed } = result;
  const h2Sections = parsed.sections.filter((section) => section.level === 2);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">Cara Tool Membaca Artikel</h2>
      <p className="mb-3 text-xs text-slate-500">
        Periksa bagian ini bila hasil terasa janggal — biasanya masalahnya ada pada format paste.
      </p>

      {parsed.inferredHeadings && (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
          Heading tidak terdeteksi dari tag HTML, jadi ditebak dari baris yang seluruhnya tebal. Untuk hasil
          paling akurat, paste ulang dari Google Docs/Word atau tulis heading dengan markdown (## dan ###).
        </p>
      )}

      <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] text-slate-500">Kata (prosa)</dt>
          <dd className="font-bold text-slate-800">{parsed.wordCount.toLocaleString("id-ID")}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] text-slate-500">Heading 2</dt>
          <dd className="font-bold text-slate-800">{parsed.h2Count}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] text-slate-500">Heading 3</dt>
          <dd className="font-bold text-slate-800">{parsed.h3Count}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] text-slate-500">Video YouTube</dt>
          <dd className="font-bold text-slate-800">
            {parsed.videoCount > 0 ? `${parsed.videoCount} (opsional)` : "Tidak ada"}
          </dd>
        </div>
      </dl>

      <details className="group mt-3">
        <summary className="cursor-pointer select-none rounded-lg bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
          Lihat {h2Sections.length} heading H2 dan jumlah paragrafnya
        </summary>
        <ol className="mt-2 space-y-1">
          {h2Sections.map((section, index) => {
            const count = section.paragraphs.length;
            const ok = count >= 2 && count <= 3;
            return (
              <li key={`${section.heading}-${index}`} className="rounded-lg border border-slate-100 px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {index + 1}. {section.heading}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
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
                        <span className="text-[11px] text-slate-600">{child.heading}</span>
                        <span
                          className={`shrink-0 text-[10px] font-bold ${
                            childOk ? "text-emerald-600" : "text-amber-600"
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
