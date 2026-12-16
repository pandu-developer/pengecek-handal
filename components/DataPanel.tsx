"use client";

import StatusBadge from "./StatusBadge";
import { getModeConfig } from "@/lib/standards";
import type { CheckerMode, UploadedImage } from "@/lib/types";

interface DataPanelProps {
  mode: CheckerMode;
  backlinkKeyword: string;
  onBacklinkKeywordChange: (value: string) => void;
  backlinkUrl: string;
  onBacklinkUrlChange: (value: string) => void;
  tags: string;
  tagCount: number;
  tagOk: boolean;
  onTagsChange: (value: string) => void;
  categories: string[];
  categoryOk: boolean;
  allCategories: string[];
  customCategories: string[];
  onToggleCategory: (value: string) => void;
  onRemoveCustomCategory: (value: string) => void;
  newCategory: string;
  onNewCategoryChange: (value: string) => void;
  onAddCategory: () => void;
  categoryError: string | null;
  uploads: UploadedImage[];
  onFiles: (files: FileList | null) => void;
  featuredImageConfirmed: boolean;
  onFeaturedImageConfirmedChange: (value: boolean) => void;
}

export default function DataPanel({
  mode,
  backlinkKeyword,
  onBacklinkKeywordChange,
  backlinkUrl,
  onBacklinkUrlChange,
  tags,
  tagCount,
  tagOk,
  onTagsChange,
  categories,
  categoryOk,
  allCategories,
  customCategories,
  onToggleCategory,
  onRemoveCustomCategory,
  newCategory,
  onNewCategoryChange,
  onAddCategory,
  categoryError,
  uploads,
  onFiles,
  featuredImageConfirmed,
  onFeaturedImageConfirmedChange,
}: DataPanelProps) {
  const standardConfig = getModeConfig(mode).standard;

  return (
    <div className="space-y-4 p-3">
      {mode === "konten" && (
        <div className="space-y-3 border-b border-garis pb-4">
          <p className="text-12 font-semibold text-baja">Data backlink (Artikel Konten)</p>
          <div>
            <label
              htmlFor="input-backlink-keyword"
              className="mb-1 block text-12 font-semibold text-baja"
            >
              Keyword backlink
            </label>
            <input
              id="input-backlink-keyword"
              value={backlinkKeyword}
              onChange={(event) => onBacklinkKeywordChange(event.target.value)}
              placeholder="contoh: hand sprayer elektrik"
              className="w-full rounded-kontrol border border-garis px-3 py-1.5 text-13 outline-none focus:border-baja"
            />
          </div>
          <div>
            <label
              htmlFor="input-backlink-url"
              className="mb-1 block text-12 font-semibold text-baja"
            >
              URL / domain tujuan backlink
            </label>
            <input
              id="input-backlink-url"
              value={backlinkUrl}
              onChange={(event) => onBacklinkUrlChange(event.target.value)}
              placeholder="contoh: https://contoh.com/artikel"
              className="w-full rounded-kontrol border border-garis px-3 py-1.5 text-13 outline-none focus:border-baja"
            />
          </div>
        </div>
      )}

      <div>
        <div className="mb-1 flex items-center justify-between text-12 font-semibold text-baja">
          <label htmlFor="input-tag">Tag / label artikel</label>
          <span className={`angka ${tagOk ? "text-hijau-lampu" : "text-merah-rm"}`}>
            {tagCount} dari minimal {standardConfig.tags.min}
          </span>
        </div>
        <textarea
          id="input-tag"
          value={tags}
          onChange={(event) => onTagsChange(event.target.value)}
          rows={3}
          placeholder="hand sprayer, sprayer elektrik, alat semprot pertanian, …"
          className="w-full resize-y rounded-kontrol border border-garis px-3 py-2 text-13 outline-none focus:border-baja"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-12 font-semibold text-baja">
          <span>Kategori</span>
          <span className={`angka ${categoryOk ? "text-hijau-lampu" : "text-merah-rm"}`}>
            {categories.length} dari minimal {standardConfig.categories.min}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {allCategories.map((option) => {
            const active = categories.includes(option);
            const isCustom = customCategories.includes(option);
            return (
              <span
                key={option}
                className={`inline-flex items-stretch overflow-hidden rounded-kontrol border text-12 font-medium transition ${
                  active ? "border-baja bg-rangka text-baja" : "border-garis text-baja-sedang"
                }`}
              >
                <label className="inline-flex cursor-pointer items-center gap-2 px-2 py-1">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleCategory(option)}
                    className="h-3.5 w-3.5 shrink-0 accent-merah-rm"
                  />
                  {option}
                </label>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomCategory(option)}
                    aria-label={`Hapus kategori ${option}`}
                    title="Hapus kategori ini"
                    className="border-l border-garis px-2 py-1 text-13 leading-none text-baja-sedang transition hover:text-merah-rm"
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAddCategory();
        }}
      >
        <div className="flex gap-2">
          <input
            value={newCategory}
            onChange={(event) => onNewCategoryChange(event.target.value)}
            maxLength={50}
            placeholder="Tambah kategori sendiri…"
            aria-label="Tambah kategori sendiri"
            className="min-w-0 flex-1 rounded-kontrol border border-garis px-3 py-1.5 text-12 outline-none focus:border-baja"
          />
          <button
            type="submit"
            disabled={!newCategory.trim()}
            className="shrink-0 rounded-kontrol border border-garis px-3 py-1.5 text-12 font-semibold text-baja transition hover:bg-rangka disabled:cursor-not-allowed disabled:opacity-40"
          >
            Tambah
          </button>
        </div>
        <p className="mt-1 text-12 text-baja-sedang">
          Kategori tambahan tersimpan otomatis di browser ini. Tekan × untuk menghapusnya.
        </p>
        {categoryError && (
          <p className="mt-1 text-12 font-medium text-merah-rm">{categoryError}</p>
        )}
      </form>

      <div>
        <div className="mb-1 flex items-center justify-between text-12 font-semibold text-baja">
          <span>Gambar dalam konten</span>
          <span className="angka text-baja-sedang">maks {standardConfig.images.maxKb} KB</span>
        </div>
        <label
          htmlFor="input-gambar"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            onFiles(event.dataTransfer.files);
          }}
          className="flex cursor-pointer flex-col gap-1 rounded-kontrol border border-dashed border-garis bg-rangka/20 px-3 py-4 text-12 text-baja-sedang transition hover:border-baja-sedang focus-within:ring-2 focus-within:ring-baja focus-within:ring-offset-2"
        >
          <span className="font-semibold text-baja">
            Tarik gambar ke sini atau pilih file
          </span>
          <span>Ukur ukuran file, bukan jumlah gambar di naskah.</span>
          <input
            id="input-gambar"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => onFiles(event.target.files)}
            className="sr-only"
          />
        </label>

        {uploads.length > 0 && (
          <table className="mt-2 w-full table-fixed border-collapse text-left text-12">
            <thead>
              <tr className="border-b border-garis text-baja-sedang">
                <th className="py-1 font-semibold">File</th>
                <th className="w-16 py-1 text-right font-semibold">Ukuran</th>
                <th className="w-24 py-1 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {uploads.map((image) => {
                const ok = image.sizeKb <= standardConfig.images.maxKb;
                return (
                  <tr key={image.name} className="border-b border-garis last:border-0">
                    <td className="truncate py-1 pr-2 text-baja" title={image.name}>
                      {image.name}
                    </td>
                    <td className="angka py-1 text-right text-baja">{image.sizeKb} KB</td>
                    <td className="py-1 pl-2 text-right">
                      <StatusBadge status={ok ? "ok" : "fail"} ukuran="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {mode === "pendukung" && (
        <label className="flex items-start gap-2 border border-garis p-2 text-12 text-baja-sedang">
          <input
            type="checkbox"
            checked={featuredImageConfirmed}
            onChange={(event) => onFeaturedImageConfirmedChange(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-merah-rm"
          />
          <span>
            Gambar unggulan sudah sesuai: foto mesin dari internal link 1, background relevan, dan
            watermark RM.
          </span>
        </label>
      )}
    </div>
  );
}
