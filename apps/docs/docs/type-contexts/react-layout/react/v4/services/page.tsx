import { ServicesPage } from './page-layout'

export function Services() {
  return (
    <ServicesPage toolbar={<input aria-label="Search services" />} actions={null}>
      <p>Your service catalog goes here.</p>
    </ServicesPage>
  )
}
