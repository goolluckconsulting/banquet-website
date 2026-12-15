/**
 * Centralized Design System Tokens
 * Covers Public Luxury, Admin SaaS, and Staff Minimal surfaces.
 */

export type SurfaceTheme = 'public' | 'admin' | 'staff'

export const palette = {
  public: {
    ivory: '#FAF8F4',
    ivoryMuted: '#F3EEE4',
    champagne: '#C5A059',
    champagneHover: '#A8823D',
    charcoal: '#1C1B18',
    charcoalMuted: '#3D3A33',
    border: '#E7DFD0',
  },
  admin: {
    canvas: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    primary: '#0F172A',
    accent: '#C5A059',
    muted: '#64748B',
  },
  staff: {
    canvas: '#FAFAF9',
    surface: '#FFFFFF',
    border: '#E7E5E4',
    primary: '#1C1917',
    accent: '#0D9488',
    muted: '#78716C',
  },
} as const

export const chartColors = {
  primary: '#C5A059',
  secondary: '#1C1B18',
  teal: '#0D9488',
  slate: '#64748B',
  amber: '#D97706',
  emerald: '#059669',
  rose: '#E11D48',
} as const

export const spacing = {
  xs: '0.25rem', // 4px
  sm: '0.5rem',  // 8px
  md: '1rem',    // 16px
  lg: '1.5rem',  // 24px
  xl: '2rem',    // 32px
  '2xl': '3rem', // 48px
} as const

export const radii = {
  sm: '0.375rem',
  md: '0.625rem',
  lg: '0.875rem',
  xl: '1.25rem',
  full: '9999px',
} as const

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const
