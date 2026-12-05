import type { SVGProps } from 'react'

interface LelanitLogoProps extends SVGProps<SVGSVGElement> {
  className?: string
}

/**
 * Custom geometric LELANIT wordmark.
 * Defining features:
 * - The first L extends its lower horizontal stroke underneath the entire wordmark.
 * - The letter A is rendered as an open geometric peak with no horizontal crossbar.
 */
export function LelanitLogo({ className = 'h-7 w-auto', ...props }: LelanitLogoProps) {
  return (
    <svg
      viewBox="0 0 430 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {/* First L + continuous extended lower horizontal bar under the entire wordmark */}
      <path
        d="M4 6H14.5V77.5H426V87.5H4V6Z"
        fill="currentColor"
      />

      {/* E */}
      <path
        d="M36 6H79V15.5H46.5V31.5H74.5V41H46.5V56.5H79V66H36V6Z"
        fill="currentColor"
      />

      {/* Second L */}
      <path
        d="M100 6H110.5V56.5H142V66H100V6Z"
        fill="currentColor"
      />

      {/* A (no horizontal crossbar, sharp geometric apex) */}
      <path
        d="M187.5 3.5L218.5 66H207L187.5 25L168 66H156.5L187.5 3.5Z"
        fill="currentColor"
      />

      {/* N (sharp geometric vertices matching reference wordmark) */}
      <path
        d="M239 3.5L284.5 50.5V6H295V68.5L249.5 21.5V66H239V3.5Z"
        fill="currentColor"
      />

      {/* I */}
      <path
        d="M322 6H332.5V66H322V6Z"
        fill="currentColor"
      />

      {/* T */}
      <path
        d="M357 6H426V15.5H396.75V66H386.25V15.5H357V6Z"
        fill="currentColor"
      />
    </svg>
  )
}
