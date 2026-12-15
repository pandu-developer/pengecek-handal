// Halaman sementara untuk meninjau fondasi desain. Dihapus di UI-06.
import StatusBadge from "@/components/StatusBadge";
import ToleranceGauge from "@/components/ToleranceGauge";

const LAMPS = ["ok", "warn", "fail", "info", "belum"] as const;

export default function GayaPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <h1 className="text-26 font-bold">Fondasi Desain</h1>
      <p className="mt-1 text-13 text-baja-sedang">
        Halaman sementara untuk meninjau lampu indikator, pengukur toleransi, dan tipografi.
      </p>

      <section className="mt-6 border border-garis bg-lembar p-4">
        <h2 className="text-16 font-semibold">Lampu indikator</h2>

        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {(["sm", "md"] as const).map((ukuran) => (
            <div key={ukuran}>
              <p className="mb-2 text-12 font-semibold text-baja-sedang">
                Ukuran {ukuran} ({ukuran === "sm" ? "10" : "14"}px)
              </p>
              <ul className="space-y-2">
                {LAMPS.map((status) => (
                  <li key={status} className="flex items-center gap-3">
                    <StatusBadge status={status} ukuran={ukuran} />
                    <span className="text-12 text-baja-sedang">tanpa kata</span>
                    <StatusBadge status={status} ukuran={ukuran} tampilkanKata={false} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 border border-garis bg-lembar p-4">
        <h2 className="text-16 font-semibold">Pengukur toleransi</h2>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Dalam rentang</p>
            <ToleranceGauge nilai={1254} min={1200} maks={1500} satuan="kata" />
          </div>
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Di bawah rentang</p>
            <ToleranceGauge nilai={1000} min={1200} maks={1500} satuan="kata" />
          </div>
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Di atas rentang</p>
            <ToleranceGauge nilai={1600} min={1200} maks={1500} satuan="kata" />
          </div>
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Batas terbuka (minimal)</p>
            <ToleranceGauge nilai={21} min={15} satuan="tag" />
          </div>
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Mode ringkas</p>
            <ToleranceGauge nilai={2.4} min={2} maks={3.5} satuan="baris" ringkas />
          </div>
          <div>
            <p className="mb-2 text-12 font-semibold text-baja-sedang">Ringkas di luar rentang</p>
            <ToleranceGauge nilai={4.6} min={2} maks={3.5} satuan="baris" ringkas />
          </div>
        </div>
      </section>

      <section className="mt-6 border border-garis bg-lembar p-4">
        <h2 className="text-16 font-semibold">Tipografi</h2>

        <p className="mt-4 text-12 font-semibold text-baja-sedang">Vonis 26px (Archivo 700)</p>
        <p className="text-26 font-bold text-baja">Belum siap terbit: 2 gagal, 3 peringatan</p>

        <p className="mt-6 text-12 font-semibold text-baja-sedang">Tabel 14px (Archivo, angka tabular)</p>
        <table className="mt-1 w-full border-collapse text-14">
          <tbody>
            <tr className="border-b border-garis">
              <td className="py-2 pr-4 text-baja-sedang">4</td>
              <td className="py-2 pr-4 font-medium">Panjang paragraf</td>
              <td className="angka py-2 text-right">1.254</td>
            </tr>
            <tr className="border-b border-garis">
              <td className="py-2 pr-4 text-baja-sedang">9</td>
              <td className="py-2 pr-4 font-medium">Tag</td>
              <td className="angka py-2 text-right">21</td>
            </tr>
          </tbody>
        </table>

        <p className="mt-6 text-12 font-semibold text-baja-sedang">
          Naskah 16,5px (Source Serif 4, line-height 1,7)
        </p>
        <p className="mt-1 max-w-[68ch] font-serif text-[16.5px] leading-[1.7] text-baja">
          Hand sprayer elektrik memudahkan penyemprotan larutan nutrisi maupun pestisida. Pilih kapasitas
          tangki yang sesuai luas lahan, lalu perhatikan daya baterai dan kualitas nozzle agar hasil semprot
          merata.
        </p>
      </section>
    </main>
  );
}
