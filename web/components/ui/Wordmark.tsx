import Link from 'next/link'

interface WordmarkProps {
  /** Renders the wordmark as a link to this href; plain text when omitted. */
  href?: string
  className?: string
  accentClassName?: string
}

export function Wordmark({ href, className, accentClassName = 'text-highlight' }: WordmarkProps) {
  const content = (
    <>
      Finance <span className={accentClassName}>Tracker</span>
    </>
  )

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    )
  }
  return <span className={className}>{content}</span>
}
