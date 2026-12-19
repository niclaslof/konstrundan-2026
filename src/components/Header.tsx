"use client";

import Logo from "./Logo";
import { InfoIcon, MoonIcon, SunIcon } from "./Icons";
import { SITE } from "@/lib/site";

interface HeaderProps {
  isDark: boolean;
  onToggleDark: () => void;
  onOpenInfo: () => void;
}

export default function Header({ isDark, onToggleDark, onOpenInfo }: HeaderProps) {
  const iconButton =
    "w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip transition-colors";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-panel border-b border-line">
      <div className="h-full flex items-center gap-3 px-3 md:px-5">
        <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" className="shrink-0" title="Till oskg.se">
          <Logo height={32} />
        </a>
        <div className="w-px h-8 bg-line shrink-0" />
        <div className="min-w-0 leading-tight">
          <h1 className="font-display font-bold text-[1.05rem] md:text-xl tracking-tight truncate">{SITE.title}</h1>
          <p className="text-[0.7rem] md:text-xs text-muted truncate">{SITE.dates}</p>
        </div>
        <div className="ml-auto flex items-center">
          <button onClick={onOpenInfo} className={iconButton} aria-label="Om Konstrundan">
            <InfoIcon className="w-5 h-5" />
          </button>
          <button
            onClick={onToggleDark}
            className={iconButton}
            aria-label={isDark ? "Byt till ljust läge" : "Byt till mörkt läge"}
          >
            {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
