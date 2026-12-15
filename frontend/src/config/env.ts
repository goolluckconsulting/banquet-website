/**
 * Typed frontend environment configuration for Next.js.
 */
export const env = {
  appName:
    process.env.NEXT_PUBLIC_APP_NAME || 'Banquet Hall Management System',
  apiBaseUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1'
  ).replace(/\/+$/, ''),
} as const
