import { HomeLayout } from 'fumadocs-ui/layouts/home'
import { BrandLogo } from '@/components/brand-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { createComponent } from '@/lib/create-component'

export const DocsHome = createComponent(HomeLayout)({
  // Fumadocs reads its layout width from this variable.
  className: '[--fd-layout-width:72rem]',
  nav: { title: <BrandLogo className="h-9" /> },
  slots: { themeSwitch: ThemeToggle },
  searchToggle: {
    enabled: false,
  },
})
