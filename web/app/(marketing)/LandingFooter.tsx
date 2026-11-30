import Link from 'next/link'

export function LandingFooter() {
  return (
    <footer className="footer">
      <div className="footerInner">
        <span>© 2026 Finance Tracker</span>
        <nav aria-label="Footer" className="footerNav">
          <a href="#features" className="footerLink">
            Features
          </a>
          <Link href="/login" className="footerLink">
            Log in
          </Link>
        </nav>
      </div>
    </footer>
  )
}
