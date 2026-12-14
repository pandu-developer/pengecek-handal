export type RuleStatus = "ok" | "warn" | "fail" | "info";

export type BlockKind = "heading" | "paragraph" | "image" | "list";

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
}

export interface AnalysisResult {
  rules: RuleResult[];
  score: number;
  status: "Siap Terbit" | "Perlu Revisi" | "Belum Memenuhi";
  blockingFailed: number;
  parsed: ParsedArticle;
  inputs: CheckInput;
  checkedAt: string;
}
