"use client";

import { AccessibleIcon, Ball, BusIcon, CloseIcon, HeartIcon } from "./Icons";
import { SITE } from "@/lib/site";

export default function InfoSheet({ open, onClose, count }: { open: boolean; onClose: () => void; count: number }) {
  if (!open) return null;
  const link = "link";
  return (
    <>
      <div className="fade-in fixed inset-0 bg-black/40 z-[70]" onClick={onClose} />
      <div
        role="dialog"
        aria-label="Om Konstrundan"
        className="fade-in fixed z-[71] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px] max-w-[94vw] max-h-[88vh] overflow-y-auto bg-panel rounded-xl shadow-[0_20px_60px_rgb(0_0_0/0.35)] p-6"
      >
        <button
          onClick={onClose}
          aria-label="Stäng"
          className="absolute top-2 right-2 w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <Ball size={36} />
        <h2 className="font-bold text-[1.625rem] leading-tight tracking-[-0.015em] mt-3">{SITE.title}</h2>
        <p className="text-muted mt-1">
          {SITE.dates}, den {SITE.edition}:e Konstrundan
        </p>

        <p className="leading-relaxed mt-4">
          {count} konstnärer i östra Skåne öppnar sina ateljéer och utställningslokaler. På Tjörnedala konsthall i
          Baskemölla visas en samlingsutställning med ett verk av varje deltagande konstnär.
        </p>

        <h3 className="font-bold mt-6 mb-2.5">Så använder du kartan</h3>
        <ul className="space-y-2.5">
          <li className="flex gap-2.5">
            <Ball size={16} className="mt-0.5 shrink-0" />
            Varje boll är en konstnär. Numret är samma som på den tryckta Konstkartan.
          </li>
          <li className="flex gap-2.5">
            <HeartIcon className="w-4 h-4 mt-0.5 shrink-0" />
            Spara dina favoriter och låt kartan lägga dem i en rutt.
          </li>
          <li className="flex gap-2.5">
            <AccessibleIcon className="w-4 h-4 mt-0.5 shrink-0" />
            Tillgängligt
          </li>
          <li className="flex gap-2.5">
            <BusIcon className="w-4 h-4 mt-0.5 shrink-0" />
            Tar emot bussar
          </li>
        </ul>

        <div className="mt-6 pt-4 border-t border-line space-y-1.5">
          <p>
            Arrangör:{" "}
            <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" className={link}>
              {SITE.org}
            </a>
          </p>
          <p>
            <a href={SITE.infoUrl} target="_blank" rel="noopener noreferrer" className={link}>
              Mer om Konstrundan på oskg.se
            </a>
          </p>
          {SITE.sponsor && (
            <p className="text-muted">
              {SITE.sponsor.label}:{" "}
              <a href={SITE.sponsor.url} target="_blank" rel="noopener noreferrer" className={link}>
                {SITE.sponsor.name}
              </a>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
