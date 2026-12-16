/**
 * Semua angka standar dikumpulkan di sini.
 * Ubah nilai di file ini bila standar perusahaan berubah — tidak perlu menyentuh UI.
 */
export const STANDARD = {
  /** Standar No. 1 — Jumlah kata artikel (tanpa heading, daftar isi, dan list). */
  wordCount: { min: 1200, max: 1500 },

  /** Standar No. 2 — Jumlah paragraf di dalam setiap Heading 2 / Heading 3. */
  paragraphPerSection: { min: 2, max: 3 },

  /**
   * Standar No. 4 — Panjang paragraf 2 s.d. 3,5 baris.
   * Jumlah baris diperkirakan dari jumlah karakter dibagi `charsPerLine`,
   * karena lebar baris di WordPress berbeda-beda. `tolerance` memberi ruang
   * agar artikel yang sudah lolos tidak salah ditandai.
   */
  paragraphLength: { minLines: 2, maxLines: 3.5, charsPerLine: 75, tolerance: 0.5 },

  /** Standar No. 9 — Minimal jumlah tag. */
  tags: { min: 15 },

  /** Standar No. 10 — Minimal jumlah kategori. */
  categories: { min: 2 },

  /** Standar No. 11 — Jumlah & ukuran gambar dalam konten. */
  images: { min: 3, max: 5, maxKb: 150 },

  /** Standar No. 8 — Panjang minimum anchor text outbound link (dalam kata). */
  outboundAnchorMinWords: 3,
} as const;

export interface WeightConfig {
  weight: number;
  /** true = bila gagal, status artikel tidak boleh "Siap Terbit". */
  blocking: boolean;
}

export const WEIGHTS: Record<string, WeightConfig> = {
  wordCount: { weight: 10, blocking: true },
  paragraphsPerSection: { weight: 12, blocking: true },
  h3Numbering: { weight: 6, blocking: false },
  paragraphLength: { weight: 8, blocking: false },
  structure: { weight: 8, blocking: true },
  cta: { weight: 12, blocking: true },
  anchorHeading: { weight: 8, blocking: true },
  outboundLink: { weight: 10, blocking: true },
  tags: { weight: 6, blocking: false },
  categories: { weight: 4, blocking: false },
  imageCount: { weight: 8, blocking: true },
  featuredImage: { weight: 4, blocking: false },
  imagePlacement: { weight: 4, blocking: false },
};

/** Ambang batas status akhir artikel. */
export const SCORE_THRESHOLD = { ready: 90, revise: 70 } as const;

export const HOMEPAGE = "https://www.rumahmesin.com/";

/** Domain website Rumah Mesin untuk pengecekan link internal. */
export const RUMAH_MESIN_DOMAIN = "rumahmesin.com";
