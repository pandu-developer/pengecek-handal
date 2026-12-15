"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { STANDARD } from "@/lib/config";
import { FIXTURES } from "@/lib/fixtures";
import { parseArticle, sanitizePastedHtml } from "@/lib/parse";
import { analyze } from "@/lib/rules";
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

export default function ArticleInput({
  onResult,
}: {
  onResult: (result: AnalysisResult) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(true);
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [featured, setFeatured] = useState(false);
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
    setFeatured(false);
    setError(null);
  }

  function handleClear() {
    if (editorRef.current) editorRef.current.innerHTML = "";
    setTags("");
    setCategories(DEFAULT_CATEGORIES);
    setUploads([]);
    setFeatured(false);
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
        featuredImageConfirmed: featured,
      });
      onResult(result);
      requestAnimationFrame(() => {
        document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memeriksa artikel.");
    }
  }

  const tagOk = tagCount >= STANDARD.tags.min;
  const categoryOk = categories.length >= STANDARD.categories.min;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">1. Paste Artikel</h2>
            <p className="text-xs text-slate-500">
              Salin dari Google Docs / Word agar heading, link, dan gambar ikut terbaca.
            </p>
          </div>
          <select
            value={fixtureSlug}
            onChange={(event) => handleLoadFixture(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="">Muat artikel contoh…</option>
            {FIXTURES.map((fixture) => (
              <option key={fixture.slug} value={fixture.slug}>
                {fixture.title}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          {empty && (
            <div className="pointer-events-none absolute inset-x-0 top-0 px-4 py-4 text-sm text-slate-400">
              Tempel artikel di sini (Ctrl+V)…
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onPaste={handlePaste}
            onInput={refreshEmpty}
            className="editor px-4 py-4 text-sm text-slate-800"
            aria-label="Area paste artikel"
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-2">
          <span className="text-[11px] text-slate-400">
            Menerima format kaya (HTML) maupun markdown (## Heading, [teks](url)).
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            Bersihkan
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">2. Data Pendukung</h2>
        <p className="mb-3 text-xs text-slate-500">
          Tag, kategori, dan gambar unggulan tidak ada di dalam teks artikel, jadi perlu diisi manual.
        </p>

        <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Tag / label artikel</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              tagOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }`}
          >
            {tagCount} / min {STANDARD.tags.min}
          </span>
        </label>
        <textarea
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          rows={3}
          placeholder="hand sprayer, sprayer elektrik, alat semprot pertanian, …"
          className="mb-4 w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />

        <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Kategori</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              categoryOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }`}
          >
            {categories.length} / min {STANDARD.categories.min}
          </span>
        </div>
        <div className="mb-2 flex flex-wrap gap-2">
          {allCategories.map((option) => {
            const active = categories.includes(option);
            const isCustom = customCategories.includes(option);
            return (
              <span
                key={option}
                className={`inline-flex items-center overflow-hidden rounded-full border text-xs font-medium transition ${
                  active
                    ? "border-brand bg-brand/5 text-brand"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(option)}
                  className={`px-3 py-1 transition ${
                    active ? "" : "hover:border-slate-400 hover:text-slate-800"
                  }`}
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
                    className={`border-l px-2 py-1 text-sm leading-none transition hover:bg-rose-50 hover:text-rose-600 ${
                      active ? "border-brand/20 text-brand" : "border-slate-200 text-slate-400"
                    }`}
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            addCustomCategory();
          }}
          className="mb-4"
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
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="submit"
              disabled={!newCategory.trim()}
              className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              + Tambah
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Kategori tambahan tersimpan otomatis di browser ini. Tekan × untuk menghapusnya.
          </p>
          {categoryError && (
            <p className="mt-1 text-[11px] font-medium text-rose-600">{categoryError}</p>
          )}
        </form>

        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Ukur ukuran gambar (opsional, maks {STANDARD.images.maxKb} KB)
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => handleFiles(event.target.files)}
          className="block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-200 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700"
        />
        {uploads.length > 0 && (
          <ul className="mt-2 space-y-1">
            {uploads.map((image) => {
              const ok = image.sizeKb <= STANDARD.images.maxKb;
              return (
                <li
                  key={image.name}
                  className={`flex items-center justify-between rounded-md px-2 py-1 text-xs ${
                    ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  }`}
                >
                  <span className="truncate">{image.name}</span>
                  <span className="font-semibold">
                    {image.sizeKb} KB {ok ? "✓" : "✗"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <label className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={featured}
            onChange={(event) => setFeatured(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#c8102e]"
          />
          <span>
            Gambar unggulan sudah sesuai: foto mesin dari internal link 1, background relevan, dan watermark RM.
          </span>
        </label>
      </section>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>
      )}

      <button
        type="button"
        onClick={handleAnalyze}
        className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark active:scale-[0.99]"
      >
        Periksa Artikel
      </button>
    </div>
  );
}
