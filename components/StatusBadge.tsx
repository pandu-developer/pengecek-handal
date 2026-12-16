import type { RuleStatus } from "@/lib/types";

type LampStatus = RuleStatus | "belum";
type LampSize = "xs" | "sm" | "md";

interface StatusBadgeProps {
  status: LampStatus;
  /** xs = 8px (catatan naskah), sm = 10px (panel/legenda), md = 14px (tabel/detail). */
  ukuran?: LampSize;
  /** Bila false, kata tetap ada untuk pembaca layar (sr-only). */
  tampilkanKata?: boolean;
}

const LABELS: Record<LampStatus, string> = {
  ok: "Lulus",
  warn: "Peringatan",
  fail: "Gagal",
  info: "Manual",
  manual: "Perlu cek manual",
  belum: "Belum diperiksa",
};

const UKURAN_PX: Record<LampSize, number> = { xs: 8, sm: 10, md: 14 };

function Lamp({ status, px }: { status: LampStatus; px: number }) {
  const common = {
    width: px,
    height: px,
    viewBox: "0 0 12 12",
    "aria-hidden": true,
    focusable: false,
    className: "shrink-0",
  } as const;

  switch (status) {
    case "ok":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="5" fill="var(--color-hijau-lampu)" />
        </svg>
      );
    case "warn":
      return (
        <svg {...common}>
          <polygon
            points="6,1 11,10.5 1,10.5"
            fill="var(--color-kuning-aman)"
            stroke="var(--color-baja)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "fail":
      return (
        <svg {...common}>
          <rect x="1" y="1" width="10" height="10" fill="var(--color-merah-rm)" />
        </svg>
      );
    case "info":
    case "manual":
      return (
        <svg {...common}>
          <circle
            cx="6"
            cy="6"
            r="4.2"
            fill="none"
            stroke="var(--color-biru-manual)"
            strokeWidth="2.2"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle
            cx="6"
            cy="6"
            r="5"
            fill="var(--color-garis)"
            fillOpacity="0.6"
            stroke="var(--color-garis)"
            strokeWidth="1"
          />
        </svg>
      );
  }
}

export default function StatusBadge({
  status,
  ukuran = "md",
  tampilkanKata = true,
}: StatusBadgeProps) {
  const label = LABELS[status];
  const visible = status === "belum" ? "" : label;
  const px = UKURAN_PX[ukuran];

  return (
    <span className="inline-flex items-center gap-1.5" role="img" aria-label={label}>
      <Lamp status={status} px={px} />
      {tampilkanKata ? (
        visible ? <span className="text-12 font-medium text-baja">{visible}</span> : null
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
