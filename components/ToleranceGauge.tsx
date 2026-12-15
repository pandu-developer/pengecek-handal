import type { CSSProperties } from "react";

interface ToleranceGaugeProps {
  nilai: number;
  min?: number;
  maks?: number;
  satuan?: string;
  format?: (n: number) => string;
  /** Versi padat untuk baris tabel: tanpa label rentang. */
  ringkas?: boolean;
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

export default function ToleranceGauge({
  nilai,
  min,
  maks,
  satuan,
  format,
  ringkas = false,
}: ToleranceGaugeProps) {
  const f = format ?? ((n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 }));
  const unit = satuan ? ` ${satuan}` : "";

  const adaMin = typeof min === "number";
  const adaMaks = typeof maks === "number";

  let lo: number;
  let hi: number;

  if (adaMin && adaMaks) {
    const span = maks! - min!;
    const pad = span > 0 ? span * 0.2 : Math.max(Math.abs(min!), 1) * 0.2;
    lo = min! - pad;
    hi = maks! + pad;
  } else if (adaMin) {
    const span = Math.max(nilai, min!) - min!;
    const pad = Math.max(span, Math.abs(min!) * 0.2, 1);
    lo = min! - pad * 0.2;
    hi = Math.max(nilai, min!) + pad;
  } else if (adaMaks) {
    const span = maks! - Math.min(nilai, maks!);
    const pad = Math.max(span, Math.abs(maks!) * 0.2, 1);
    lo = Math.min(nilai, maks!) - pad;
    hi = maks! + pad * 0.2;
  } else {
    const span = Math.max(Math.abs(nilai), 1);
    lo = Math.min(0, nilai - span * 0.2);
    hi = Math.max(nilai, 0) + span * 0.2;
  }

  if (hi === lo) hi = lo + 1;

  const pct = (value: number) => clamp(((value - lo) / (hi - lo)) * 100, 0, 100);

  const bandStart = adaMin ? pct(min!) : 0;
  const bandEnd = adaMaks ? pct(maks!) : 100;
  const openKanan = adaMin && !adaMaks;
  const openKiri = !adaMin && adaMaks;

  const diBawah = adaMin && nilai < min!;
  const diAtas = adaMaks && nilai > maks!;
  const keluar = diBawah || diAtas;
  const selisih = diBawah ? min! - nilai : diAtas ? nilai - maks! : 0;
  const marker = pct(nilai);

  const bandStyle: CSSProperties = {
    left: openKiri ? "12px" : `${bandStart}%`,
    width:
      openKanan || openKiri
        ? `calc(${Math.max(bandEnd - bandStart, 0)}% - 12px)`
        : `${Math.max(bandEnd - bandStart, 0)}%`,
    backgroundColor: "var(--color-hijau-lampu)",
    opacity: 0.2,
  };

  const fadeSegments: Array<{ left: string; opacity: number }> = [];
  if (openKanan) {
    for (let i = 0; i < 6; i += 1) {
      fadeSegments.push({
        left: `calc(100% - ${12 - i * 2}px)`,
        opacity: 0.2 * ((5 - i) / 5),
      });
    }
  }
  if (openKiri) {
    for (let i = 0; i < 6; i += 1) {
      fadeSegments.push({
        left: `${i * 2}px`,
        opacity: 0.2 * (i / 5),
      });
    }
  }

  const rentang = adaMin && adaMaks
    ? `${f(min!)} sampai ${f(maks!)}`
    : adaMin
      ? `${f(min!)} ke atas`
      : adaMaks
        ? `${f(maks!)} ke bawah`
        : "";

  const selisihTeks = keluar ? `${diBawah ? "kurang" : "lebih"} ${f(selisih)}` : "";

  let aria: string;
  if (adaMin && adaMaks) {
    if (diBawah) aria = `${f(nilai)}${unit}, kurang ${f(selisih)} dari batas minimal ${f(min!)}${unit}`;
    else if (diAtas) aria = `${f(nilai)}${unit}, lebih ${f(selisih)} dari batas maksimal ${f(maks!)}${unit}`;
    else aria = `${f(nilai)}${unit}, dalam rentang ${f(min!)} sampai ${f(maks!)}${unit}`;
  } else if (adaMin) {
    aria = `${f(nilai)}${unit}, ${diBawah ? `kurang ${f(selisih)} dari ` : ""}minimal ${f(min!)}${unit}`;
  } else if (adaMaks) {
    aria = `${f(nilai)}${unit}, ${diAtas ? `lebih ${f(selisih)} dari ` : ""}maksimal ${f(maks!)}${unit}`;
  } else {
    aria = `${f(nilai)}${unit}`;
  }

  return (
    <div className="w-full" role="img" aria-label={aria}>
      <div className="relative h-1.5 w-full bg-rangka" aria-hidden>
        <span className="absolute inset-y-0" style={bandStyle} />
        {fadeSegments.map((segment, index) => (
          <span
            key={index}
            className="absolute inset-y-0 w-0.5"
            style={{
              left: segment.left,
              opacity: segment.opacity,
              backgroundColor: "var(--color-hijau-lampu)",
            }}
          />
        ))}
        <span
          className="absolute top-[-4px] w-0.5"
          style={{
            left: `calc(${marker}% - 1px)`,
            height: 14,
            backgroundColor: keluar ? "var(--color-merah-rm)" : "var(--color-baja)",
          }}
        />
      </div>

      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span
          className={`angka text-12 font-semibold ${keluar ? "text-merah-rm" : "text-baja"}`}
        >
          {f(nilai)}
          {selisihTeks ? <span className="ml-1 font-medium">{selisihTeks}</span> : null}
        </span>
        {!ringkas && rentang ? (
          <span className="angka text-12 text-baja-sedang">{rentang}</span>
        ) : null}
      </div>
    </div>
  );
}
