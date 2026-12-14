import type { ReactNode } from 'react'
import './ButtonLink.css'

interface ButtonLinkProps {
  href: string
  variant: 'primary' | 'secondary' | 'ghost'
  children: ReactNode
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean
}

/** A link styled as the design's `.btn`. */
function ButtonLink({ href, variant, children, external = false }: ButtonLinkProps) {
  return (
    <a
      className={`btn btn--${variant}`}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  )
}

export default ButtonLink
