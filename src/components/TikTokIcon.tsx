/**
 * TikTok mark in the same stroke style as the Lucide social icons
 * (Lucide does not ship a TikTok icon).
 */
export default function TikTokIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4c.6 2.5 2.4 4.3 5 5" />
    </svg>
  );
}
