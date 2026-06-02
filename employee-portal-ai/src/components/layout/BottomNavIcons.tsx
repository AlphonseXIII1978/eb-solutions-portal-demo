import type { FC, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function IconHome(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Shield — complementary health / coverage protection */
export function IconCoverage(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Claim form / reimbursement document */
export function IconClaims(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 4h8l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M16 4v4h4" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9 13h6M9 17h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="9" cy="9" r="1" fill="currentColor" />
    </svg>
  )
}

/** Medical & wellness services */
export function IconServices(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="5"
        y="8"
        width="14"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M12 8V5a2 2 0 0 1 4 0v3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M12 13v4M10 15h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

/** Voluntary benefits top-up — stacked coverage layers */
export function IconTopUpFlexi(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="14"
        width="16"
        height="6"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="6"
        y="9"
        width="12"
        height="6"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M12 4v4M10 6h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Contact / advisor */
export function IconContact(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8 8h8M8 12h5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M14.5 17.5L13 19"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** User profile */
export function IconProfile(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Benefits assistant — conversational support */
export function IconAssistant(props: IconProps) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 8a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2h-1.5l-2.5 2.5V15H7a2 2 0 0 1-2-2V8z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="10.5" r="1" fill="currentColor" />
      <circle cx="12" cy="10.5" r="1" fill="currentColor" />
      <circle cx="14.5" cy="10.5" r="1" fill="currentColor" />
    </svg>
  )
}

export type BottomNavRouteId = 'home' | 'coverage' | 'topup' | 'claims' | 'services' | 'contact' | 'profile'

export const BOTTOM_NAV_ROUTES: {
  id: BottomNavRouteId
  to: string
  end: boolean
  Icon: FC<IconProps>
}[] = [
  { id: 'home', to: '/', end: true, Icon: IconHome },
  { id: 'coverage', to: '/coverage', end: false, Icon: IconCoverage },
  { id: 'topup', to: '/top-up', end: false, Icon: IconTopUpFlexi },
  { id: 'claims', to: '/claims', end: false, Icon: IconClaims },
  { id: 'services', to: '/services', end: false, Icon: IconServices },
  { id: 'contact', to: '/contact', end: false, Icon: IconContact },
  { id: 'profile', to: '/profile', end: false, Icon: IconProfile },
]
