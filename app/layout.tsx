import type { Metadata } from "next";
import { Archivo, Source_Serif_4 } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import { CheckerProvider } from "@/components/checker-context";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-ui",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-naskah",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pengecek Artikel — Standar Rumah Mesin",
  description:
    "Periksa kesesuaian artikel pendukung produk terhadap Standar Konten Artikel Pendukung (Produk) Rumah Mesin secara otomatis.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${archivo.variable} ${sourceSerif.variable}`}>
      <body className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
        <CheckerProvider>
          <SiteHeader />
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
          <footer className="no-print shrink-0 border-t border-garis bg-lembar py-3 text-center text-12 text-baja-sedang">
            Pengecek Artikel — dibuat untuk PKL. Analisis berjalan sepenuhnya di browser, tanpa server dan
            tanpa database.
          </footer>
        </CheckerProvider>
      </body>
    </html>
  );
}
