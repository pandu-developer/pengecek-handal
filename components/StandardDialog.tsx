"use client";

import { useEffect, useRef } from "react";
import { getStandards } from "./standards";
import { useChecker } from "./checker-context";

interface StandardDialogProps {
  open: boolean;
  onClose: () => void;
  returnFocusTo?: React.RefObject<HTMLButtonElement | null>;
}

/** Dialog acuan 13 poin standar menggunakan elemen <dialog> bawaan. */
export default function StandardDialog({
  open,
  onClose,
  returnFocusTo,
}: StandardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { mode } = useChecker();
  const standards = getStandards(mode);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  function handleClose() {
    onClose();
    requestAnimationFrame(() => {
      returnFocusTo?.current?.focus();
    });
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      className="m-auto max-h-[80dvh] w-[min(880px,92vw)] overflow-auto border border-garis bg-lembar p-0 text-baja shadow-[0_8px_32px_rgba(30,41,59,0.25)] backdrop:bg-baja/50"
      aria-labelledby="acuan-standar-judul"
    >
      <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-garis bg-lembar px-4 py-3">
        <h2 id="acuan-standar-judul" className="text-16 font-semibold">
          Acuan {standards.length} poin standar
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="px-2 py-1 text-12 font-medium text-baja hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-baja"
        >
          Tutup
        </button>
      </div>
      <table className="w-full text-left text-13">
        <thead className="border-b border-garis bg-rangka text-baja">
          <tr>
            <th className="w-12 px-4 py-2 font-semibold">No</th>
            <th className="w-56 px-4 py-2 font-semibold">Bagian</th>
            <th className="px-4 py-2 font-semibold">Keterangan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-garis">
          {standards.map((item) => (
            <tr key={item.no}>
              <td className="px-4 py-2.5 align-top font-semibold tabular-nums">
                {item.no}
              </td>
              <td className="px-4 py-2.5 align-top font-medium">
                {item.bagian}
              </td>
              <td className="px-4 py-2.5 align-top text-baja-sedang">
                {item.keterangan}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </dialog>
  );
}
