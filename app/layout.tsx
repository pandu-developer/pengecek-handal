import type { Metadata } from "next";
import { Archivo, Source_Serif_4 } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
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
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          Pengecek Artikel — dibuat untuk PKL. Analisis berjalan sepenuhnya di browser, tanpa server dan tanpa
          database.
        </footer>
      </body>
    </html>
  );
}
