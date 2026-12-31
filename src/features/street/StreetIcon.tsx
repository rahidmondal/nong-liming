export function StreetIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 44V18H42V44" />
      <path d="M4 18L8 10H40L44 18Z" fill="currentColor" fillOpacity=".15" />
      <path d="M4 18q3.3 4 6.7 0q3.3 4 6.7 0q3.3 4 6.6 0q3.3 4 6.7 0q3.3 4 6.7 0q3.3 4 6.6 0" />
      <rect x="12" y="25" width="24" height="7" rx="1.5" fill="currentColor" fillOpacity=".25" />
      <path d="M12 44V36H22V44M27 36H36V41H27Z" />
      <path d="M2 44H46" />
    </svg>
  );
}
