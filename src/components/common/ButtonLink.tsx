import type { ReactNode } from 'react'
import './ButtonLink.css'

interface ButtonLinkProps {
  href: string
  variant: 'primary' | 'secondary' | 'ghost' | 'card'
  children: ReactNode
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean
  /** Accessible name, when the visible label alone doesn't say where it goes. */
  ariaLabel?: string
}

/** A link styled as the design's `.btn`. */
function ButtonLink({ href, variant, children, external = false, ariaLabel }: ButtonLinkProps) {
  return (
    <a
      className={`btn btn--${variant}`}
      href={href}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  )
}

export default ButtonLink
