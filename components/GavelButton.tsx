import { ButtonHTMLAttributes, ReactNode } from 'react'

function GavelIcon() {
  return (
    <svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
      {/* sound block */}
      <rect x="6" y="44" width="30" height="4" rx="1.5" fill="#d8b768" />
      {/* impact sparks */}
      <g className="gavel-spark" stroke="#d8b768" strokeWidth="2" strokeLinecap="round">
        <path d="M6 38 L2 35" />
        <path d="M5 42 L1 42" />
        <path d="M9 34 L7 30" />
      </g>
      {/* gavel */}
      <g className="gavel-swing">
        <rect x="48" y="16" width="4" height="26" rx="2" fill="#d8b768" />
        <rect x="39" y="4" width="22" height="12" rx="3" fill="#d8b768" />
        <rect x="42" y="4" width="2.5" height="12" fill="#0f1b33" opacity="0.35" />
        <rect x="56.5" y="4" width="2.5" height="12" fill="#0f1b33" opacity="0.35" />
      </g>
    </svg>
  )
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }

export default function GavelButton({ children, className = '', ...rest }: Props) {
  return (
    <button {...rest} className={`gavel-btn ${className}`}>
      <span className="gavel-wrap" aria-hidden="true">
        <GavelIcon />
      </span>
      <span>{children}</span>
    </button>
  )
}