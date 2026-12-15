import type {
  ParsedArticle,
  RuleFinding,
  RuleLocation,
  RuleResult,
} from "@/lib/types";

function potong(value: string, maks: number): string {
  const bersih = value.replace(/\s+/g, " ").trim();
  return bersih.length > maks ? `${bersih.slice(0, maks - 1)}…` : bersih;
}

function labelLokasi(lokasi: RuleLocation, parsed: ParsedArticle): string {
  const teks = lokasi.teks ? potong(lokasi.teks, 46) : "";

  switch (lokasi.jenis) {
    case "paragraf": {
      const nomor =
        typeof lokasi.indeks === "number" ? `Paragraf ${lokasi.indeks + 1}` : "Paragraf";
      const induk = lokasi.teks
        ? parsed.sections.find((section) => section.paragraphs.includes(lokasi.teks!))
        : undefined;
      return induk ? `${nomor} di bawah ${potong(induk.heading, 42)}` : nomor;
    }
    case "heading":
      return teks ? `Heading “${teks}”` : "Heading";
    case "gambar":
      return typeof lokasi.indeks === "number" ? `Gambar ${lokasi.indeks + 1}` : "Gambar";
    case "link":
      return teks ? `Tautan “${teks}”` : "Tautan";
    case "bagian":
      return teks || "Naskah";
    default:
      return "Naskah";
  }
}

function temuanDari(rule: RuleResult): RuleFinding[] {
  if (rule.temuan) return rule.temuan;
  if (rule.status === "ok") return [];
  if (rule.detail) return rule.detail.slice(0, 5).map((pesan) => ({ pesan }));
  return [];
}

interface IssueListProps {
  rule: RuleResult;
  parsed: ParsedArticle;
  onLihatDiNaskah: (lokasi: RuleLocation) => void;
}

export default function IssueList({ rule, parsed, onLihatDiNaskah }: IssueListProps) {
  const temuan = temuanDari(rule);

  return (
    <section>
      <h3 className="border-b border-garis pb-1 text-13 font-semibold text-baja">
        Temuan ({temuan.length})
      </h3>

      {temuan.length === 0 ? (
        <p className="py-2 text-12 text-baja-sedang">Tidak ada temuan pada standar ini.</p>
      ) : (
        <ol className="divide-y divide-garis">
          {temuan.map((item, index) => {
            const lokasi = item.lokasi;
            const duplikat =
              lokasi?.jenis === "bagian" && lokasi.teks === item.pesan;
            return (
              <li key={index} className="py-2">
                {lokasi && !duplikat && (
                  <p className="text-12 font-semibold text-baja" title={lokasi.teks}>
                    {labelLokasi(lokasi, parsed)}
                  </p>
                )}
                <p className="mt-0.5 text-13 text-baja">{item.pesan}</p>
                {item.saran && (
                  <p className="mt-0.5 text-12 text-baja-sedang">{item.saran}</p>
                )}
                {lokasi && !duplikat && (
                  <button
                    type="button"
                    onClick={() => onLihatDiNaskah(lokasi)}
                    className="mt-1.5 inline-flex h-8 items-center rounded-kontrol border border-garis px-2 text-12 font-semibold text-baja transition hover:bg-rangka/40"
                  >
                    Lihat di naskah
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
