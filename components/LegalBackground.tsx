export function Scales({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="100" cy="24" r="7" fill="currentColor" />
      <path d="M100 31V150" />
      <path d="M30 46H170" />
      <path d="M72 168H128M82 158H118" />
      <path d="M100 150V158" />
      <path d="M36 47L14 108M36 47L58 108" />
      <path d="M10 108A26 16 0 0 0 62 108Z" fill="currentColor" />
      <path d="M164 47L142 108M164 47L186 108" />
      <path d="M138 108A26 16 0 0 0 190 108Z" fill="currentColor" />
    </svg>
  )
}

function Courthouse({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 220" className={className} fill="currentColor" aria-hidden="true">
      <polygon points="40,70 300,10 560,70" />
      <rect x="40" y="74" width="520" height="12" />
      <rect x="62" y="90" width="28" height="94" />
      <rect x="150" y="90" width="28" height="94" />
      <rect x="238" y="90" width="28" height="94" />
      <rect x="326" y="90" width="28" height="94" />
      <rect x="414" y="90" width="28" height="94" />
      <rect x="502" y="90" width="28" height="94" />
      <rect x="40" y="184" width="520" height="10" />
      <rect x="24" y="194" width="552" height="10" />
      <rect x="8" y="204" width="584" height="16" />
    </svg>
  )
}

export default function LegalBackground({ variant = 'light' }: { variant?: 'dark' | 'light' }) {
  const dark = variant === 'dark'
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background: dark
          ? 'linear-gradient(135deg, #0a1326, #0f1b33 55%, #1a2b4d)'
          : '#f6f1e7',
      }}
    >
      <Scales
        className={`absolute -right-10 top-24 h-[360px] w-[360px] sm:h-[520px] sm:w-[520px] ${
          dark ? 'text-gold-500 opacity-[0.10]' : 'text-navy-900 opacity-[0.06]'
        }`}
      />
      <Courthouse
        className={`absolute bottom-0 left-1/2 w-[820px] max-w-none -translate-x-1/2 ${
          dark ? 'text-white opacity-[0.06]' : 'text-navy-900 opacity-[0.05]'
        }`}
      />
    </div>
  )
}