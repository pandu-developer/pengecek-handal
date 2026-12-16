export type RuleStatus = "ok" | "warn" | "fail" | "info" | "manual";

export type CheckerMode = "pendukung" | "konten";

export type BlockKind = "heading" | "paragraph" | "image" | "video" | "linkMandiri" | "list";

export interface Block {
  kind: BlockKind;
  level?: number;
  text?: string;
  href?: string;
  src?: string;
  alt?: string;
  /** Paragraf yang seluruh teksnya tebal (dipakai sebagai heading cadangan). */
  boldOnly?: boolean;
}

export interface SectionInfo {
  heading: string;
  level: number;
  /** Heading H2 induk (untuk H3). H2 berisi teksnya sendiri. */
  level2Parent: string | null;
  paragraphs: string[];
  images: number;
  /** Link pada heading (dipakai untuk CTA). */
  href?: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  section: string | null;
  underH2: boolean;
}

export interface ArticleLink {
  href: string;
  text: string;
  inHeading: boolean;
  headingText?: string;
}

export interface ParsedArticle {
  title: string;
  blocks: Block[];
  sections: SectionInfo[];
  intro: string[];
  paragraphs: string[];
  images: ArticleImage[];
  links: ArticleLink[];
  videoCount: number;
  wordCount: number;
  h2Count: number;
  h3Count: number;
  /** true bila heading tidak ada di HTML dan ditebak dari baris tebal. */
  inferredHeadings: boolean;
}

export interface UploadedImage {
  name: string;
  sizeKb: number;
}

export interface CheckInput {
  tags: string;
  categories: string[];
  uploadedImages: UploadedImage[];
  featuredImageConfirmed: boolean;
  /** Khusus mode Artikel Konten: keyword yang dijadikan anchor text backlink. */
  backlinkKeyword?: string;
  /** Khusus mode Artikel Konten: URL/domain tujuan backlink. */
  backlinkUrl?: string;
}

export type RuleLocationKind = "paragraf" | "heading" | "gambar" | "link" | "bagian";

/** Penunjuk ke bagian naskah. Aditif; tidak memengaruhi status. */
export interface RuleLocation {
  jenis: RuleLocationKind;
  /** Indeks mengikuti urutan di ParsedArticle (paragraf/gambar) bila tersedia. */
  indeks?: number;
  teks?: string;
}

/** Angka ukur untuk pengukur toleransi. Aditif; tidak memengaruhi status. */
export interface RuleMeasurement {
  nilai: number;
  min?: number;
  maks?: number;
  satuan: string;
}

/** Satu temuan terstruktur (pesan, saran, dan lokasi di naskah). */
export interface RuleFinding {
  pesan: string;
  saran?: string;
  lokasi?: RuleLocation;
}

export interface RuleResult {
  id: string;
  no: number;
  title: string;
  standard: string;
  status: RuleStatus;
  weight: number;
  blocking: boolean;
  summary: string;
  detail?: string[];
  /** Angka ukur untuk S01, S04, S09, S10, S11. */
  ukur?: RuleMeasurement;
  /** Temuan berstruktur; detail[] tetap dipertahankan untuk kompatibilitas. */
  temuan?: RuleFinding[];
}

export interface AnalysisResult {
  rules: RuleResult[];
  score: number;
  status: "Siap Terbit" | "Perlu Revisi" | "Belum Memenuhi";
  blockingFailed: number;
  parsed: ParsedArticle;
  inputs: CheckInput;
  checkedAt: string;
  mode: CheckerMode;
  modeLabel: string;
}
