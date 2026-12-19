"use client";

import Logo from "./Logo";
import { InfoIcon } from "./Icons";
import { SITE } from "@/lib/site";
import { useLang } from "@/lib/i18n";

export default function Header({ onOpenInfo }: { onOpenInfo: () => void }) {
  const { t, toggle } = useLang();
  const button =
    "h-11 rounded-full flex items-center justify-center text-ink hover:bg-chip transition-colors";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-panel">
      <div className="h-full flex items-center gap-2.5 md:gap-3 pl-3 pr-1 md:pl-5 md:pr-3">
        <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" className="shrink-0" title={t.toOrgSite}>
          <Logo height={30} />
        </a>
        <div className="w-px h-8 bg-line shrink-0" />
        <div className="min-w-0">
          <h1 className="font-bold text-[1.0625rem] md:text-[1.25rem] leading-tight tracking-[-0.015em] whitespace-nowrap">
            {SITE.title}
          </h1>
          <p className="text-[0.8125rem] leading-tight text-muted truncate">{t.dates}</p>
        </div>
        <div className="ml-auto flex items-center">
          {/* Knappen visar språket man byter till. */}
          <button onClick={toggle} className={`${button} w-10 md:w-11 text-sm font-bold`} aria-label={t.switchLanguage}>
            {t.otherLanguage}
          </button>
          <button onClick={onOpenInfo} className={`${button} w-10 md:w-11`} aria-label={t.about}>
            <InfoIcon className="w-[1.375rem] h-[1.375rem]" />
          </button>
        </div>
      </div>
    </header>
  );
}
