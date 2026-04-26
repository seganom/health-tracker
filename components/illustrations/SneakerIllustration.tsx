// components/illustrations/SneakerIllustration.tsx
type Props = { size?: number }

export function SneakerIllustration({ size = 48 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Sole */}
      <path d="M4 36 Q4 41 9 41 L39 41 Q44 41 44 36 L44 33 L4 33 Z" fill="#0D9488" />
      {/* Upper body */}
      <path d="M7 33 L7 23 Q7 19 12 19 L29 19 Q37 17 42 23 L44 33 Z" fill="#2DD4BF" />
      {/* Toe cap */}
      <path d="M7 33 L7 25 Q7 21 13 21 L19 21 L19 33 Z" fill="#14B8A6" />
      {/* Lace lines */}
      <line x1="21" y1="21" x2="40" y2="21" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="25" x2="41" y2="25" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="29" x2="43" y2="29" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      {/* Heel detail */}
      <rect x="7" y="19" width="4" height="14" rx="2" fill="#14B8A6" />
    </svg>
  )
}
