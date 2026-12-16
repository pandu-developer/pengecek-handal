"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import StatusBadge from "./StatusBadge";
import { safeUrl } from "@/lib/sanitize";
import type {
  AnalysisResult,
  Block,
  RuleLocation,
  RuleResult,
  RuleStatus,
} from "@/lib/types";

interface NaskahViewProps {
  result: AnalysisResult;
  selectedId: string | null;
  onPilihStandar: (id: string) => void;
  sorot: { lokasi: RuleLocation; nonce: number } | null;
}

interface Mark {
  rule: RuleResult;
  pesan: string;
  saran?: string;
  lokasi: RuleLocation;
}

interface BlockMeta {
  paragraphIndex: number;
  imageIndex: number;
  headingIndex: number;
  listIndex: number;
}

const RANK: Record<RuleStatus, number> = { fail: 0, warn: 1, manual: 2, info: 3, ok: 4 };

function normalisasi(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function cariIndeksBlok(
  lokasi: RuleLocation,
  blocks: Block[],
  paragraphBlockIndices: number[],
  imageBlockIndices: number[],
): number[] {
  switch (lokasi.jenis) {
    case "paragraf": {
      if (
        typeof lokasi.indeks === "number" &&
        paragraphBlockIndices[lokasi.indeks] !== undefined
      ) {
        return [paragraphBlockIndices[lokasi.indeks]];
      }
      const teks = normalisasi(lokasi.teks);
      if (!teks) return [];
      const persis = blocks
        .map((block, index) => ({ block, index }))
        .filter(({ block }) => block.kind === "paragraph" && normalisasi(block.text) === teks)
        .map(({ index }) => index);
      if (persis.length) return persis;
      const mirip = blocks.findIndex(
        (block) => block.kind === "paragraph" && normalisasi(block.text).includes(teks),
      );
      return mirip >= 0 ? [mirip] : [];
    }
    case "heading": {
      const teks = normalisasi(lokasi.teks);
      if (!teks) return [];
      const persis = blocks
        .map((block, index) => ({ block, index }))
        .filter(({ block }) => block.kind === "heading" && normalisasi(block.text) === teks)
        .map(({ index }) => index);
      if (persis.length) return persis;
      const mirip = blocks.findIndex(
        (block) => block.kind === "heading" && normalisasi(block.text).includes(teks),
      );
      return mirip >= 0 ? [mirip] : [];
    }
    case "gambar": {
      if (
        typeof lokasi.indeks === "number" &&
        imageBlockIndices[lokasi.indeks] !== undefined
      ) {
        return [imageBlockIndices[lokasi.indeks]];
      }
      const teks = normalisasi(lokasi.teks);
      if (!teks) return [];
      const persis = blocks
        .map((block, index) => ({ block, index }))
        .filter(
          ({ block }) =>
            block.kind === "image" &&
            (normalisasi(block.alt) === teks || normalisasi(block.src) === teks),
        )
        .map(({ index }) => index);
      if (persis.length) return persis;
      const mirip = blocks.findIndex(
        (block) =>
          block.kind === "image" &&
          (normalisasi(block.alt).includes(teks) || normalisasi(block.src).includes(teks)),
      );
      return mirip >= 0 ? [mirip] : [];
    }
    case "link": {
      const teks = normalisasi(lokasi.teks);
      if (!teks) return [];
      const mirip = blocks.findIndex(
        (block) =>
          (block.kind === "heading" || block.kind === "paragraph") &&
          normalisasi(block.text).includes(teks),
      );
      return mirip >= 0 ? [mirip] : [];
    }
    case "bagian": {
      const teks = normalisasi(lokasi.teks);
      if (!teks) return [];
      if (/kesimpulan/i.test(teks)) {
        const index = blocks.findIndex(
          (block) => block.kind === "heading" && /kesimpulan/i.test(normalisasi(block.text)),
        );
        return index >= 0 ? [index] : [];
      }
      if (/\bcta\b/i.test(teks) || /rekomendasi/i.test(teks)) {
        const index = blocks.findIndex(
          (block) => block.kind === "heading" && /rekomendasi/i.test(normalisasi(block.text)),
        );
        return index >= 0 ? [index] : [];
      }
      return [];
    }
    default:
      return [];
  }
}

function kelasHeading(level: number): string {
  const dasar = "m-0 font-bold leading-snug text-baja";
  if (level === 1) return `${dasar} text-[1.7rem] leading-tight`;
  if (level === 2) return `${dasar} text-[1.25rem]`;
  if (level === 3) return `${dasar} text-[1.05rem]`;
  return `${dasar} text-[1rem]`;
}

function jarakBlok(block: Block): { mt: number; mb: number } {
  if (
    block.kind === "paragraph" ||
    block.kind === "list" ||
    block.kind === "video" ||
    block.kind === "linkMandiri"
  ) {
    return { mt: 0, mb: 12 };
  }
  if (block.kind === "image") return { mt: 16, mb: 16 };
  if (block.kind === "heading") {
    const level = block.level ?? 2;
    if (level === 1) return { mt: 0, mb: 16 };
    if (level === 2) return { mt: 24, mb: 8 };
    if (level === 3) return { mt: 16, mb: 6 };
    return { mt: 12, mb: 4 };
  }
  return { mt: 0, mb: 0 };
}

function BlokTautan({ block, label }: { block: Block; label: string }) {
  const href = safeUrl(block.href ?? block.text, "href");
  const teks = block.text ?? block.href ?? label;
  return (
    <p className="m-0 break-all font-sans text-12 text-baja-sedang">
      {href ? (
        <a
          href={href}
          className="underline decoration-garis underline-offset-4 hover:decoration-baja"
        >
          {teks}
        </a>
      ) : (
        teks
      )}
    </p>
  );
}

function tinggiCatatan(jumlah: number): number {
  return jumlah > 0 ? jumlah * 16 + (jumlah - 1) * 2 : 0;
}

function statusTerburuk(marks: Mark[]): RuleStatus {
  let status: RuleStatus = "ok";
  for (const mark of marks) {
    if (RANK[mark.rule.status] < RANK[status]) status = mark.rule.status;
  }
  return status;
}

function warnaLampu(status: RuleStatus): string {
  if (status === "fail") return "bg-merah-rm";
  if (status === "warn") return "bg-kuning-aman";
  if (status === "info" || status === "manual") return "bg-biru-manual";
  return "bg-transparent";
}

function warnaTeks(status: RuleStatus): string {
  if (status === "fail") return "text-merah-rm";
  if (status === "warn") return "text-kuning-teks";
  if (status === "info" || status === "manual") return "text-biru-manual";
  return "text-baja-sedang";
}

function labelGutter(block: Block, meta: BlockMeta): string {
  if (block.kind === "paragraph") return `P${meta.paragraphIndex + 1}`;
  if (block.kind === "heading") return `H${block.level ?? 2}`;
  if (block.kind === "image") return `Gbr${meta.imageIndex + 1}`;
  if (block.kind === "video") return "Video/Embed";
  if (block.kind === "linkMandiri") return "Link";
  return "";
}

export default function NaskahView({
  result,
  selectedId,
  onPilihStandar,
  sorot,
}: NaskahViewProps) {
  const refs = useRef<Array<HTMLDivElement | null>>([]);
  const [kilat, setKilat] = useState<number | null>(null);

  const data = useMemo(() => {
    const blocks = result.parsed.blocks;
    const paragraphBlockIndices: number[] = [];
    const imageBlockIndices: number[] = [];
    const meta: BlockMeta[] = [];
    let paragraphIndex = -1;
    let imageIndex = -1;
    let headingIndex = -1;
    let listIndex = -1;

    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      if (block.kind === "paragraph") {
        paragraphIndex += 1;
        paragraphBlockIndices.push(index);
      } else if (block.kind === "image") {
        imageIndex += 1;
        imageBlockIndices.push(index);
      } else if (block.kind === "heading") {
        headingIndex += 1;
      } else if (block.kind === "list") {
        listIndex += 1;
      }
      meta.push({ paragraphIndex, imageIndex, headingIndex, listIndex });
    }

    const marksByBlock = new Map<number, Mark[]>();
    for (const rule of result.rules) {
      if (!rule.temuan) continue;
      for (const finding of rule.temuan) {
        if (!finding.lokasi) continue;
        const indices = cariIndeksBlok(
          finding.lokasi,
          blocks,
          paragraphBlockIndices,
          imageBlockIndices,
        );
        for (const index of indices) {
          const daftar = marksByBlock.get(index) ?? [];
          const duplikat = daftar.some(
            (mark) => mark.rule.id === rule.id && mark.pesan === finding.pesan,
          );
          if (!duplikat) {
            daftar.push({
              rule,
              pesan: finding.pesan,
              saran: finding.saran,
              lokasi: finding.lokasi,
            });
            marksByBlock.set(index, daftar);
          }
        }
      }
    }

    return { blocks, meta, marksByBlock, paragraphBlockIndices, imageBlockIndices };
  }, [result]);

  useEffect(() => {
    setKilat(null);
  }, [result.checkedAt]);

  useEffect(() => {
    if (!sorot) return;
    const indices = cariIndeksBlok(
      sorot.lokasi,
      data.blocks,
      data.paragraphBlockIndices,
      data.imageBlockIndices,
    );
    const index = indices[0];
    if (index === undefined) return;
    const element = refs.current[index];
    if (!element) return;

    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({
      block: "center",
      behavior: kurangiGerak ? "auto" : "smooth",
    });

    setKilat(null);
    const raf = window.requestAnimationFrame(() => setKilat(index));
    const timer = window.setTimeout(() => setKilat(null), 600);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [sorot, data]);

  return (
    <div className="px-3 py-4 sm:px-4">
      <div className="font-serif text-[16.5px] leading-[1.7] text-baja">
        {data.blocks.map((block, index) => {
          const marks = data.marksByBlock.get(index) ?? [];
          const meta = data.meta[index];
          const jenis =
            block.kind === "paragraph"
              ? "paragraf"
              : block.kind === "image"
                ? "gambar"
                : block.kind === "heading"
                  ? "heading"
                  : block.kind === "video"
                    ? "video"
                    : block.kind === "linkMandiri"
                      ? "link"
                      : "daftar";
          const indeks =
            block.kind === "paragraph"
              ? meta.paragraphIndex
              : block.kind === "image"
                ? meta.imageIndex
                : block.kind === "heading"
                  ? meta.headingIndex
                  : meta.listIndex;
          const status = statusTerburuk(marks);
          const terpilih = marks.some((mark) => mark.rule.id === selectedId);
          const bayangan =
            status === "warn" ? "0 0 0 1px var(--color-baja)" : undefined;
          const gutter = labelGutter(block, meta);
          const punyaTanda = marks.length > 0;
          const tandaBerikut = data.marksByBlock.get(index + 1)?.length ?? 0;
          const jarak = jarakBlok(block);
          const mt = Math.max(jarak.mt, tinggiCatatan(marks.length));
          const mb = Math.max(jarak.mb, tinggiCatatan(tandaBerikut));

          return (
            <div
              key={index}
              ref={(element) => {
                refs.current[index] = element;
              }}
              data-lokasi={`${jenis}:${indeks}`}
              data-lokasi-jenis={jenis}
              data-lokasi-indeks={indeks}
              data-lokasi-teks={
                block.kind === "image" ? (block.alt ?? "") : (block.text ?? "")
              }
              style={{ marginTop: mt, marginBottom: mb }}
              className={`relative scroll-mt-16 ${
                kilat === index ? "kilat-sorot" : ""
              }`}
            >
              {punyaTanda && (
                <div className="absolute bottom-full left-0 right-0 grid grid-cols-[32px_3px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[44px_3px_minmax(0,1fr)]">
                  <span aria-hidden />
                  <span aria-hidden />
                  <div className="min-w-0 max-w-[68ch] space-y-0.5">
                    {marks.map((mark, urutan) => {
                      const lengkap = `${mark.rule.no}. ${mark.rule.title}. ${mark.pesan}${
                        mark.saran ? ` ${mark.saran}` : ""
                      }`;
                      return (
                        <button
                          key={`${mark.rule.id}-${urutan}`}
                          type="button"
                          onClick={() => onPilihStandar(mark.rule.id)}
                          title={lengkap}
                          aria-label={lengkap}
                          className={`flex w-full min-w-0 items-center gap-1.5 text-left font-sans text-12 leading-4 transition hover:underline ${warnaTeks(
                            mark.rule.status,
                          )}`}
                        >
                          <StatusBadge
                            status={mark.rule.status}
                            ukuran="xs"
                            tampilkanKata={false}
                          />
                          <span className="truncate">{mark.pesan}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-[32px_3px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[44px_3px_minmax(0,1fr)]">
                <div className="angka pt-1 text-right font-sans text-[11px] font-semibold leading-4 text-baja-sedang sm:text-12">
                  {gutter}
                </div>

                <div className="flex items-stretch justify-center">
                  {marks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onPilihStandar(marks[0].rule.id)}
                      title={`${marks[0].rule.no}. ${marks[0].rule.title}`}
                      aria-label={`Pilih standar ${marks[0].rule.no} ${marks[0].rule.title}`}
                      className="flex h-full w-full items-stretch justify-center p-0"
                    >
                      <span
                        className={`block shrink-0 self-stretch ${warnaLampu(status)}`}
                        style={{
                          width: terpilih ? 5 : 3,
                          boxShadow: bayangan,
                        }}
                      />
                    </button>
                  )}
                </div>

                <div className="min-w-0 max-w-[68ch]">
                  {block.kind === "heading" &&
                    (() => {
                      const level = Math.min(6, Math.max(1, block.level ?? 2));
                      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
                      const href = safeUrl(block.href, "href");
                      return (
                        <Tag className={kelasHeading(level)}>
                          {href ? (
                            <a
                              href={href}
                              className="underline decoration-garis underline-offset-4 hover:decoration-baja"
                            >
                              {block.text}
                            </a>
                          ) : (
                            block.text
                          )}
                        </Tag>
                      );
                    })()}

                  {block.kind === "paragraph" && <p className="m-0">{block.text}</p>}

                  {block.kind === "video" && (
                    <BlokTautan block={block} label="Video/Embed" />
                  )}

                  {block.kind === "linkMandiri" && (
                    <BlokTautan block={block} label="Link" />
                  )}

                  {block.kind === "list" && (
                    <ul className="m-0 list-disc space-y-1 pl-5">
                      <li>{block.text}</li>
                    </ul>
                  )}

                  {block.kind === "image" &&
                    (() => {
                      const src = safeUrl(block.src, "src");
                      if (!src) {
                        return (
                          <p className="m-0 font-sans text-12 text-baja-sedang">
                            Gambar tidak dapat ditampilkan.
                          </p>
                        );
                      }
                      return (
                        <img
                          src={src}
                          alt={block.alt ?? ""}
                          loading="lazy"
                          className="m-0 block h-auto w-full max-w-full"
                        />
                      );
                    })()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
