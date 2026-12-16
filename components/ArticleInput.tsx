"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DataPanel from "./DataPanel";
import NaskahView from "./NaskahView";
import { getModeConfig } from "@/lib/standards";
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

export default function ArticleInput({
  onResult,
}: {
  onResult: (result: AnalysisResult) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const {
    mode,
    result,
    setResult,
    usang,
    tandaiUsang,
    featuredImageConfirmed,
    setFeaturedImageConfirmed,
    tab,
    setTab,
    modeNaskah,
    setModeNaskah,
    selectedId,
    setSelectedId,
    sorot,
    setInputError,
    daftarkanPeriksaUlang,
  } = useChecker();
  const [empty, setEmpty] = useState(true);
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [backlinkKeyword, setBacklinkKeyword] = useState("");
  const [backlinkUrl, setBacklinkUrl] = useState("");
  const [fixtureSlug, setFixtureSlug] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [fokusEditor, setFokusEditor] = useState(false);

  const tagCount = useMemo(
    () => tags.split(/[,\n;]+/).filter((tag) => tag.trim()).length,
    [tags],
  );

  const allCategories = useMemo(
    () => [...CATEGORY_OPTIONS, ...customCategories],
    [customCategories],
  );

  const standardConfig = getModeConfig(mode).standard;
  const tagOk = tagCount >= standardConfig.tags.min;
  const categoryOk = categories.length >= standardConfig.categories.min;
  const backlinkOk =
    mode !== "konten" || (backlinkKeyword.trim().length > 0 && backlinkUrl.trim().length > 0);
  const featuredOk = mode !== "pendukung" || featuredImageConfirmed;
  const belum =
    (tagOk ? 0 : 1) +
    (categoryOk ? 0 : 1) +
    (featuredOk ? 0 : 1) +
    (backlinkOk ? 0 : 1);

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

  useEffect(() => {
    if (!fokusEditor) return;
    editorRef.current?.focus();
    setFokusEditor(false);
  }, [fokusEditor]);

  function refreshEmpty() {
    const el = editorRef.current;
    setEmpty(!el || ((el.textContent ?? "").trim() === "" && !el.querySelector("img")));
  }

  function tandaiDataBerubah() {
    if (result) tandaiUsang();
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
    if (!html) return;
    event.preventDefault();
    const clean = sanitizePastedHtml(html);
    const applied =
      typeof document !== "undefined" &&
      typeof document.execCommand === "function" &&
      document.execCommand("insertHTML", false, clean);
    if (!applied) editorRef.current?.insertAdjacentHTML("beforeend", clean);
    refreshEmpty();
    setInputError(null);
    if (result) tandaiUsang();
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
    setModeNaskah("tulis");
    setTab("naskah");
    setInputError(null);
    if (result) tandaiUsang();
  }

  function handleClear() {
    if (editorRef.current) editorRef.current.innerHTML = "";
    setTags("");
    setCategories(DEFAULT_CATEGORIES);
    setUploads([]);
    setBacklinkKeyword("");
    setBacklinkUrl("");
    setFeaturedImageConfirmed(false);
    setFixtureSlug("");
    setModeNaskah("tulis");
    setTab("naskah");
    setInputError(null);
    refreshEmpty();
    setResult(null);
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setUploads(
      Array.from(files).map((file) => ({
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
      })),
    );
    tandaiDataBerubah();
  }

  function toggleCategory(value: string) {
    setCategories((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
    tandaiDataBerubah();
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
    tandaiDataBerubah();
  }

  function removeCustomCategory(value: string) {
    persistCustomCategories(customCategories.filter((option) => option !== value));
    setCategories((current) => current.filter((item) => item !== value));
    tandaiDataBerubah();
  }

  function handleAnalyze() {
    const el = editorRef.current;
    if (!el) return;
    const text = (el.textContent ?? "").trim();
    if (!text) {
      setInputError("Naskah kosong. Tempel artikel di panel kiri.");
      setModeNaskah("tulis");
      setTab("naskah");
      setFokusEditor(true);
      return;
    }

    setInputError(null);
    try {
      const parsed = parseArticle(el.innerHTML);
      const hasil = analyze(
        parsed,
        {
          tags,
          categories,
          uploadedImages: uploads,
          featuredImageConfirmed,
          backlinkKeyword,
          backlinkUrl,
        },
        mode,
      );
      onResult(hasil);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
      setInputError(
        `Naskah gagal dibaca${detail}. Periksa kembali format HTML atau markdown, lalu coba lagi.`,
      );
      setModeNaskah("tulis");
      setTab("naskah");
      setFokusEditor(true);
    }
  }

  function handleEditorKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      handleAnalyze();
    }
  }

  useEffect(() => {
    daftarkanPeriksaUlang(handleAnalyze);
    return () => daftarkanPeriksaUlang(null);
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-lembar">
      <div
        role="tablist"
        aria-label="Panel input"
        className="flex shrink-0 items-stretch gap-1 border-b border-garis bg-rangka/45 px-3"
      >
        <button
          type="button"
          role="tab"
          id="tab-naskah"
          aria-selected={tab === "naskah"}
          aria-controls="panel-naskah"
          onClick={() => setTab("naskah")}
          className={`flex items-center border-t-2 px-3 py-1.5 text-13 font-semibold transition ${
            tab === "naskah"
              ? "border-t-baja bg-lembar text-baja"
              : "border-t-transparent text-baja-sedang hover:text-baja"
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
          className={`flex items-center border-t-2 px-3 py-1.5 text-13 font-semibold transition ${
            tab === "data"
              ? "border-t-baja bg-lembar text-baja"
              : "border-t-transparent text-baja-sedang hover:text-baja"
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
          {result && modeNaskah === "periksa" && (
            <>
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-garis bg-lembar px-3 py-1.5">
                <span className="text-12 text-baja-sedang">Mode periksa</span>
                <button
                  type="button"
                  onClick={() => setModeNaskah("tulis")}
                  className="h-8 rounded-kontrol px-2 text-12 font-semibold text-baja transition hover:bg-rangka/40"
                >
                  Ubah naskah
                </button>
              </div>
              <NaskahView
                result={result}
                selectedId={selectedId}
                onPilihStandar={setSelectedId}
                sorot={sorot}
              />
            </>
          )}

          <div
            className="relative h-full"
            hidden={Boolean(result) && modeNaskah === "periksa"}
          >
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
              onInput={() => {
                refreshEmpty();
                setInputError(null);
                if (result) tandaiUsang();
              }}
              onKeyDown={handleEditorKeyDown}
              className="editor h-full max-w-[68ch] px-3 py-3 font-serif text-[16.5px] leading-[1.7] text-baja"
              aria-label="Area paste artikel"
            />
          </div>
        </div>

        <div
          role="tabpanel"
          id="panel-data"
          aria-labelledby="tab-data"
          hidden={tab !== "data"}
        >
          <DataPanel
            mode={mode}
            backlinkKeyword={backlinkKeyword}
            onBacklinkKeywordChange={(value) => {
              setBacklinkKeyword(value);
              tandaiDataBerubah();
            }}
            backlinkUrl={backlinkUrl}
            onBacklinkUrlChange={(value) => {
              setBacklinkUrl(value);
              tandaiDataBerubah();
            }}
            tags={tags}
            tagCount={tagCount}
            tagOk={tagOk}
            onTagsChange={(value) => {
              setTags(value);
              tandaiDataBerubah();
            }}
            categories={categories}
            categoryOk={categoryOk}
            allCategories={allCategories}
            customCategories={customCategories}
            onToggleCategory={toggleCategory}
            onRemoveCustomCategory={removeCustomCategory}
            newCategory={newCategory}
            onNewCategoryChange={(value) => {
              setNewCategory(value);
              if (categoryError) setCategoryError(null);
            }}
            onAddCategory={addCustomCategory}
            categoryError={categoryError}
            uploads={uploads}
            onFiles={handleFiles}
            featuredImageConfirmed={featuredImageConfirmed}
            onFeaturedImageConfirmedChange={setFeaturedImageConfirmed}
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-garis px-3 py-2">
        <button
          type="button"
          onClick={handleAnalyze}
          className="h-9 rounded-kontrol bg-merah-rm px-4 text-13 font-semibold text-lembar transition hover:bg-brand-dark"
        >
          {result && usang ? "Periksa ulang" : "Periksa artikel"}
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="h-9 rounded-kontrol px-2 text-13 font-medium text-baja-sedang transition hover:text-baja"
        >
          Bersihkan
        </button>
        <label className="ml-auto flex min-w-0 max-w-full items-center gap-2 text-12 text-baja-sedang">
          <span className="shrink-0">Contoh</span>
          <select
            value={fixtureSlug}
            onChange={(event) => handleLoadFixture(event.target.value)}
            className="h-9 min-w-0 rounded-kontrol border border-garis bg-lembar px-2 text-13 text-baja"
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
