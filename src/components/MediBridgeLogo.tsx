interface MediBridgeLogoProps {
  className?: string;
  compact?: boolean;
}

export function MediBridgeLogo({ className = '', compact = false }: MediBridgeLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="8" fill="#0B1F3A" />
        {/* Bridge arch */}
        <path
          d="M6 25C9.5 16.5 26.5 16.5 30 25"
          stroke="#2DD4BF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Bridge deck */}
        <path
          d="M5 25H31"
          stroke="#E2E8F0"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Medical cross centered above bridge */}
        <path
          d="M18 8V15M14.5 11.5H21.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap">
          MediBridge
        </span>
      )}
    </div>
  );
}
