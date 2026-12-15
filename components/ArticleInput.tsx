"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { STANDARD } from "@/lib/config";
import { FIXTURES } from "@/lib/fixtures";
import { parseArticle, sanitizePastedHtml } from "@/lib/parse";
import { analyze } from "@/lib/rules";
import { useChecker } from "@/components/checker-context";
import type { AnalysisResult, UploadedImage } from "@/lib/types";

const DEFAULT_CATEGORIES = ["Artikel Proses", "Wawasan Produk"];
const CATEGORY_OPTIONS = [
  "Artikel Proses",
  "Wawasan Produk",
  "Tips & Panduan",
  "Wawasan Mesin",
  "Berita",
];
const CUSTOM_CATEGORY_KEY = "pengecek:kategori-tambahan";
const MAX_CATEGORY_LENGTH = 40;

type Tab = "naskah" | "data";

export default function ArticleInput({
  onResult,
}: {
  onResult: (result: AnalysisResult) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const { featuredImageConfirmed, setFeaturedImageConfirmed } = useChecker();
  const [tab, setTab] = useState<Tab>("naskah");
  const [empty, setEmpty] = useState(true);
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fixtureSlug, setFixtureSlug] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const tagCount = useMemo(
    () => tags.split(/[,\n;]+/).filter((tag) => tag.trim()).length,
    [tags],
  );

  const allCategories = useMemo(
    () => [...CATEGORY_OPTIONS, ...customCategories],
    [customCategories],
  );

  const tagOk = tagCount >= STANDARD.tags.min;
  const categoryOk = categories.length >= STANDARD.categories.min;
  const belum = (tagOk ? 0 : 1) + (categoryOk ? 0 : 1) + (featuredImageConfirmed ? 0 : 1);

  // Muat kategori tambahan yang pernah disimpan pengguna.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_CATEGORY_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setCustomCategories(
          parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0),
        );
      }
    } catch {
      /* localStorage tidak tersedia — abaikan */
    }
  }, []);

  function refreshEmpty() {
    const el = editorRef.current;
    setEmpty(!el || ((el.textContent ?? "").trim() === "" && !el.querySelector("img")));
  }

  function fillEditor(html: string) {
    const el = editorRef.current;
    if (!el) return;
    el.innerHTML = html;
    el.querySelectorAll("img[data-src]").forEach((img) => {
      const src = img.getAttribute("data-src");
      if (src) img.setAttribute("src", src);
    });
    refreshEmpty();
  }

  function handlePaste(event: React.ClipboardEvent<HTMLDivElement>) {
    const html = event.clipboardData.getData("text/html");
    if (!html) return; // biarkan paste teks polos berjalan normal
    event.preventDefault();
    const clean = sanitizePastedHtml(html);
    const applied =
      typeof document !== "undefined" &&
      typeof document.execCommand === "function" &&
      document.execCommand("insertHTML", false, clean);
    if (!applied) editorRef.current?.insertAdjacentHTML("beforeend", clean);
    refreshEmpty();
  }

  function handleLoadFixture(slug: string) {
    setFixtureSlug(slug);
    const fixture = FIXTURES.find((item) => item.slug === slug);
    if (!fixture) return;
    fillEditor(sanitizePastedHtml(fixture.html));
    setTags(fixture.tags.join(", "));
    setCategories(fixture.categories);
    setUploads([]);
    setFeaturedImageConfirmed(false);
    setError(null);
    setTab("naskah");
  }

  function handleClear() {
    if (editorRef.current) editorRef.current.innerHTML = "";
    setTags("");
    setCategories(DEFAULT_CATEGORIES);
    setUploads([]);
    setFeaturedImageConfirmed(false);
    setError(null);
    setFixtureSlug("");
    refreshEmpty();
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setUploads(
      Array.from(files).map((file) => ({
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
      })),
    );
  }

  function toggleCategory(value: string) {
    setCategories((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function persistCustomCategories(next: string[]) {
    setCustomCategories(next);
    try {
      window.localStorage.setItem(CUSTOM_CATEGORY_KEY, JSON.stringify(next));
    } catch {
      /* localStorage tidak tersedia — data tetap hidup selama sesi */
    }
  }

  function addCustomCategory() {
    const value = newCategory.trim().replace(/\s+/g, " ");
    if (!value) return;
    if (value.length > MAX_CATEGORY_LENGTH) {
      setCategoryError(`Nama kategori maksimal ${MAX_CATEGORY_LENGTH} karakter.`);
      return;
    }
    const duplicate = allCategories.some(
      (option) => option.toLowerCase() === value.toLowerCase(),
    );
    if (duplicate) {
      setCategoryError("Kategori itu sudah ada.");
      return;
    }
    setCategoryError(null);
    persistCustomCategories([...customCategories, value]);
    setCategories((current) => [...current, value]);
    setNewCategory("");
  }

  function removeCustomCategory(value: string) {
    persistCustomCategories(customCategories.filter((option) => option !== value));
    setCategories((current) => current.filter((item) => item !== value));
  }

  function handleAnalyze() {
    const el = editorRef.current;
    if (!el) return;
    const text = (el.textContent ?? "").trim();
    if (!text) {
      setError("Artikel masih kosong. Paste artikel terlebih dahulu.");
      return;
    }
    setError(null);
    try {
      const parsed = parseArticle(el.innerHTML);
      const result = analyze(parsed, {
        tags,
        categories,
        uploadedImages: uploads,
        featuredImageConfirmed,
      });
      onResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memeriksa artikel.");
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-lembar">
      <div
        role="tablist"
        aria-label="Panel input"
        className="flex shrink-0 items-stretch gap-4 border-b border-garis px-3"
      >
        <button
          type="button"
          role="tab"
          id="tab-naskah"
          aria-selected={tab === "naskah"}
          aria-controls="panel-naskah"
          onClick={() => setTab("naskah")}
          className={`-mb-px border-b-2 px-1 py-2 text-13 font-semibold transition ${
            tab === "naskah"
              ? "border-baja text-baja"
              : "border-transparent text-baja-sedang hover:text-baja"
          }`}
        >
          Naskah
        </button>
        <button
          type="button"
          role="tab"
          id="tab-data"
          aria-selected={tab === "data"}
          aria-controls="panel-data"
          onClick={() => setTab("data")}
          className={`-mb-px border-b-2 px-1 py-2 text-13 font-semibold transition ${
            tab === "data"
              ? "border-baja text-baja"
              : "border-transparent text-baja-sedang hover:text-baja"
          }`}
        >
          Data{belum > 0 ? ` (${belum} belum)` : ""}
        </button>
      </div>

      <div className="min-h-0 flex-1 lg:overflow-auto">
        <div
          role="tabpanel"
          id="panel-naskah"
          aria-labelledby="tab-naskah"
          hidden={tab !== "naskah"}
          className="h-full"
        >
          <div className="relative h-full">
            {empty && (
              <p className="pointer-events-none absolute inset-x-0 top-0 px-3 py-3 text-14 text-baja-sedang">
                Tempel artikel di sini. Format HTML dan markdown diterima.
              </p>
            )}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onPaste={handlePaste}
              onInput={refreshEmpty}
              className="editor h-full px-3 py-3 text-14 text-baja"
              aria-label="Area paste artikel"
            />
          </div>
        </div>

        <div
          role="tabpanel"
          id="panel-data"
          aria-labelledby="tab-data"
          hidden={tab !== "data"}
          className="space-y-4 p-3"
        >
          <div>
            <div className="mb-1 flex items-center justify-between text-12 font-semibold text-baja">
              <label htmlFor="input-tag">Tag / label artikel</label>
              <span className={`angka ${tagOk ? "text-hijau-lampu" : "text-merah-rm"}`}>
                {tagCount} dari minimal {STANDARD.tags.min}
              </span>
            </div>
            <textarea
              id="input-tag"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              rows={3}
              placeholder="hand sprayer, sprayer elektrik, alat semprot pertanian, …"
              className="w-full resize-y rounded-kontrol border border-garis px-3 py-2 text-13 outline-none focus:border-baja"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-12 font-semibold text-baja">
              <span>Kategori</span>
              <span className={`angka ${categoryOk ? "text-hijau-lampu" : "text-merah-rm"}`}>
                {categories.length} dari minimal {STANDARD.categories.min}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((option) => {
                const active = categories.includes(option);
                const isCustom = customCategories.includes(option);
                return (
                  <span
                    key={option}
                    className={`inline-flex items-center overflow-hidden rounded-kontrol border text-12 font-medium transition ${
                      active ? "border-baja bg-rangka text-baja" : "border-garis text-baja-sedang"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(option)}
                      aria-pressed={active}
                      className="px-2 py-1 transition hover:text-baja"
                    >
                      {active ? "✓ " : ""}
                      {option}
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => removeCustomCategory(option)}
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
              addCustomCategory();
            }}
          >
            <div className="flex gap-2">
              <input
                value={newCategory}
                onChange={(event) => {
                  setNewCategory(event.target.value);
                  if (categoryError) setCategoryError(null);
                }}
                maxLength={MAX_CATEGORY_LENGTH + 10}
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
            <label
              htmlFor="input-gambar"
              className="mb-1 block text-12 font-semibold text-baja"
            >
              Ukur ukuran gambar (opsional, maks {STANDARD.images.maxKb} KB)
            </label>
            <input
              id="input-gambar"
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => handleFiles(event.target.files)}
              className="block w-full cursor-pointer rounded-kontrol border border-dashed border-garis bg-rangka/40 px-3 py-2 text-12 text-baja-sedang file:mr-3 file:rounded-kontrol file:border-0 file:bg-rangka file:px-3 file:py-1.5 file:text-12 file:font-semibold file:text-baja"
            />
            {uploads.length > 0 && (
              <ul className="mt-2 divide-y divide-garis border border-garis">
                {uploads.map((image) => {
                  const ok = image.sizeKb <= STANDARD.images.maxKb;
                  return (
                    <li
                      key={image.name}
                      className="flex items-center justify-between gap-2 px-2 py-1 text-12"
                    >
                      <span className="truncate text-baja">{image.name}</span>
                      <span
                        className={`angka font-semibold ${ok ? "text-hijau-lampu" : "text-merah-rm"}`}
                      >
                        {image.sizeKb} KB
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <label className="flex items-start gap-2 border border-garis p-2 text-12 text-baja-sedang">
            <input
              type="checkbox"
              checked={featuredImageConfirmed}
              onChange={(event) => setFeaturedImageConfirmed(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#c8102e]"
            />
            <span>
              Gambar unggulan sudah sesuai: foto mesin dari internal link 1, background relevan, dan
              watermark RM.
            </span>
          </label>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="shrink-0 border-t border-garis bg-rose-50 px-3 py-2 text-12 font-medium text-merah-rm"
        >
          {error}
        </p>
      )}

      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-garis px-3 py-2">
        <button
          type="button"
          onClick={handleAnalyze}
          className="h-9 rounded-kontrol bg-merah-rm px-4 text-13 font-semibold text-lembar transition hover:bg-brand-dark"
        >
          Periksa artikel
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="h-9 rounded-kontrol px-2 text-13 font-medium text-baja-sedang transition hover:text-baja"
        >
          Bersihkan
        </button>
        <label className="ml-auto flex items-center gap-2 text-12 text-baja-sedang">
          <span>Contoh</span>
          <select
            value={fixtureSlug}
            onChange={(event) => handleLoadFixture(event.target.value)}
            className="h-9 rounded-kontrol border border-garis bg-lembar px-2 text-13 text-baja"
            aria-label="Muat artikel contoh"
          >
            <option value="">Pilih artikel…</option>
            {FIXTURES.map((fixture) => (
              <option key={fixture.slug} value={fixture.slug}>
                {fixture.title}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
