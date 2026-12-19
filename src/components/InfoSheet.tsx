"use client";

import { AccessibleIcon, Ball, BusIcon, CheckIcon, CloseIcon, HeartIcon } from "./Icons";
import { SITE } from "@/lib/site";
import { useT } from "@/lib/i18n";
import { useInstall } from "@/lib/useInstall";

interface InfoSheetProps {
  open: boolean;
  onClose: () => void;
  count: number;
  isDark: boolean;
  onToggleDark: () => void;
}

export default function InfoSheet({ open, onClose, count, isDark, onToggleDark }: InfoSheetProps) {
  const t = useT();
  const { help, install } = useInstall();
  if (!open) return null;
  return (
    <>
      <div className="fade-in fixed inset-0 bg-black/40 z-[70]" onClick={onClose} />
      <div
        role="dialog"
        aria-label={t.about}
        className="fade-in fixed z-[71] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px] max-w-[94vw] max-h-[88vh] overflow-y-auto bg-panel rounded-xl shadow-[0_20px_60px_rgb(0_0_0/0.35)] p-6"
      >
        <button
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-2 right-2 w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <Ball size={36} />
        <h2 className="font-bold text-[1.625rem] leading-tight tracking-[-0.015em] mt-3">{SITE.title}</h2>
        <p className="text-muted mt-1">{t.edition(t.dates, SITE.edition)}</p>

        <p className="leading-relaxed mt-4">{t.aboutBody(count)}</p>

        <h3 className="font-bold mt-6 mb-2.5">{t.howTo}</h3>
        <ul className="space-y-2.5">
          <li className="flex gap-2.5">
            <Ball size={16} className="mt-0.5 shrink-0" />
            {t.howBall}
          </li>
          <li className="flex gap-2.5">
            <HeartIcon className="w-4 h-4 mt-0.5 shrink-0" />
            {t.howFavorites}
          </li>
          <li className="flex gap-2.5">
            <CheckIcon className="w-4 h-4 mt-0.5 shrink-0" />
            {t.howVisited}
          </li>
          <li className="flex gap-2.5">
            <AccessibleIcon className="w-4 h-4 mt-0.5 shrink-0" />
            {t.accessible}
          </li>
          <li className="flex gap-2.5">
            <BusIcon className="w-4 h-4 mt-0.5 shrink-0" />
            {t.bus}
          </li>
        </ul>

        {help !== "none" && (
          <div className="mt-6 border-t border-line pt-4">
            <h3 className="font-bold mb-1.5">{t.installTitle}</h3>
            {help === "button" ? (
              <button
                onClick={install}
                className="mt-1 h-12 px-5 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold hover:opacity-85 transition-opacity"
              >
                {t.installButton}
              </button>
            ) : (
              <p className="text-muted">{help === "ios" ? t.installIos : t.installOther}</p>
            )}
          </div>
        )}

        <button
          role="switch"
          aria-checked={isDark}
          onClick={onToggleDark}
          className={`w-full flex items-center justify-between border-t border-line pt-4 font-semibold ${help === "none" ? "mt-6" : "mt-4"}`}
        >
          {t.darkMode}
          <span
            className={`relative w-11 h-6 rounded-full transition-colors ${isDark ? "bg-ink" : "bg-line"}`}
            aria-hidden
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-panel transition-transform ${
                isDark ? "translate-x-5" : ""
              }`}
            />
          </span>
        </button>

        <div className="mt-4 pt-4 border-t border-line space-y-1.5">
          <p>
            {t.organiser}:{" "}
            <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" className="link">
              {SITE.org}
            </a>
          </p>
          <p>
            <a href={SITE.infoUrl} target="_blank" rel="noopener noreferrer" className="link">
              {t.moreAboutKonstrundan}
            </a>
          </p>
          {SITE.sponsor && (
            <p className="text-muted">
              {t.mainSponsor}:{" "}
              <a href={SITE.sponsor.url} target="_blank" rel="noopener noreferrer" className="link">
                {SITE.sponsor.name}
              </a>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
