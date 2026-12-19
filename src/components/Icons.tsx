type P = { className?: string };

const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const AccessibleIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="4.5" r="1.6" fill="currentColor" stroke="none" />
    <path d="M11 8v5.5h5l2.5 5" />
    <path d="M11 10.5h4.5" />
    <path d="M8.2 11.2a5.5 5.5 0 1 0 6.6 7.3" />
  </svg>
);

export const BusIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="3.5" width="16" height="13.5" rx="2.5" />
    <path d="M4 11h16M8 3.5v7.5M16 3.5v7.5" />
    <path d="M7.5 17v2.5M16.5 17v2.5" />
    <circle cx="8" cy="14" r=".6" fill="currentColor" />
    <circle cx="16" cy="14" r=".6" fill="currentColor" />
  </svg>
);

export const HeartIcon = ({ className, filled }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
  </svg>
);

export const CloseIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const SearchIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);

export const InfoIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5" />
    <circle cx="12" cy="7.8" r=".7" fill="currentColor" />
  </svg>
);

export const SunIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
);

export const MoonIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);

export const PinIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

export const PhoneIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);

export const MailIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);

export const GlobeIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.300 6.500-3.800 9c-2.500-2.500-3.800-5.500-3.800-9S9.500 5.500 12 3z" />
  </svg>
);

export const InstagramIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17" cy="7" r=".8" fill="currentColor" />
  </svg>
);

export const RouteIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3l9 9-9 9-9-9z" />
    <path d="M9 14v-2.500h5.500M12.500 9l2.500 2.500-2.500 2.500" />
  </svg>
);

export const ShareIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 15V3.500M8 7l4-4 4 4" />
    <path d="M5 12v6.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V12" />
  </svg>
);

export const ListIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20" />
    <circle cx="4.500" cy="6.500" r=".9" fill="currentColor" />
    <circle cx="4.500" cy="12" r=".9" fill="currentColor" />
    <circle cx="4.500" cy="17.500" r=".9" fill="currentColor" />
  </svg>
);

export const ArrowLeftIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

/** ÖSKG-bollen. */
export const Ball = ({ size = 16, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
    <path d="M12 0a12 12 0 0 0 0 24z" fill="#FEED00" />
    <path d="M12 0a12 12 0 0 1 0 24z" fill="#E30713" />
  </svg>
);

export const CheckIcon = ({ className }: P) => (
  <svg {...base} strokeWidth={2.5} className={className}>
    <path d="M4.5 12.5l5 5 10-11" />
  </svg>
);

export const PrintIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M7 9V3.5h10V9" />
    <rect x="3.5" y="9" width="17" height="8" rx="1.5" />
    <path d="M7 14.5h10v6H7z" />
  </svg>
);
