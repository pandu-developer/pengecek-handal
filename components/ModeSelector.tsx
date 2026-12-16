"use client";

import { MODE_LIST } from "@/lib/standards";
import { useChecker } from "./checker-context";

export default function ModeSelector() {
  const { mode, setMode } = useChecker();

  return (
    <section
      className="no-print shrink-0 border-b border-garis bg-lembar px-3 py-2 lg:px-4"
      aria-label="Pilih mode standar"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-12 font-semibold text-baja-sedang">Mode standar</span>
        <div role="tablist" aria-label="Mode standar" className="flex flex-wrap items-stretch gap-1">
          {MODE_LIST.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="panel-pengecekan"
                onClick={() => setMode(item.id)}
                className={`flex min-h-[36px] items-center border-t-2 px-3 py-1.5 text-13 font-semibold transition ${
                  active
                    ? "border-t-baja bg-rangka/45 text-baja"
                    : "border-t-transparent text-baja-sedang hover:text-baja"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="text-12 text-baja-sedang">
          {MODE_LIST.find((item) => item.id === mode)?.description}
        </p>
      </div>
    </section>
  );
}
