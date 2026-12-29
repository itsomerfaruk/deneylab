import { useId } from 'react'

export function Logo({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill={`url(#${id})`} />
      <circle cx="24" cy="24" r="5" fill="#fff" />
      <g fill="none" stroke="#fff" strokeWidth="1.6" opacity=".9">
        <ellipse cx="24" cy="24" rx="16" ry="6" />
        <ellipse cx="24" cy="24" rx="16" ry="6" transform="rotate(60 24 24)" />
        <ellipse cx="24" cy="24" rx="16" ry="6" transform="rotate(120 24 24)" />
      </g>
    </svg>
  )
}
