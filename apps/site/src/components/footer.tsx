import { Link } from '@tanstack/react-router'
import { docsUrl } from '@/lib/docs-url'
import { BrandLogo } from './brand-logo'
import { FooterLink } from './footer-link'
import { ThemeToggle } from './theme-toggle'
import { Kicker } from './ui/kicker'
import { PageWrap } from './ui/page-wrap'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="company-footer border-t border-line px-4 pb-14 pt-12 text-sea-ink-soft">
      <PageWrap className="grid gap-10 sm:grid-cols-3">
        <div>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea-ink"
          >
            <BrandLogo />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Business automation and custom software for small businesses on Long Island and beyond.
          </p>
        </div>

        <nav aria-label="Services">
          <Kicker className="mb-3">Services</Kicker>
          <ul className="space-y-2 p-0">
            <li>
              <FooterLink to="/" hash="workflows">
                What you can automate
              </FooterLink>
            </li>
            <li>
              <FooterLink to="/" hash="case-studies">
                Selected work
              </FooterLink>
            </li>
            <li>
              <FooterLink to="/" hash="calculator">
                Savings calculator
              </FooterLink>
            </li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <Kicker className="mb-3">Company</Kicker>
          <ul className="space-y-2 p-0">
            <li>
              <a href={docsUrl}>Documentation</a>
            </li>
            <li>
              <FooterLink to="/" hash="contact">
                Free workflow assessment
              </FooterLink>
            </li>
          </ul>
        </nav>
      </PageWrap>

      <PageWrap className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">&copy; {year} JF Develops. All rights reserved.</p>
        <div className="flex items-center gap-3">
          <span className="text-xs">Appearance</span>
          <ThemeToggle />
        </div>
      </PageWrap>
    </footer>
  )
}
