// components/illustrations/ScaleIllustration.tsx
type Props = { size?: number }

export function ScaleIllustration({ size = 48 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Scale arc top */}
      <path d="M6 22 Q24 6 42 22" fill="#14B8A6" />
      {/* Scale body */}
      <rect x="4" y="20" width="40" height="22" rx="6" fill="#2DD4BF" />
      {/* Display screen */}
      <rect x="12" y="24" width="24" height="10" rx="3" fill="white" opacity="0.95" />
      {/* Eyes */}
      <circle cx="19" cy="28.5" r="1.5" fill="#2DD4BF" />
      <circle cx="29" cy="28.5" r="1.5" fill="#2DD4BF" />
      {/* Smile */}
      <path
        d="M19 31.5 Q24 35 29 31.5"
        stroke="#2DD4BF"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Feet */}
      <rect x="8" y="39" width="9" height="4" rx="2" fill="#0D9488" />
      <rect x="31" y="39" width="9" height="4" rx="2" fill="#0D9488" />
    </svg>
  )
}
