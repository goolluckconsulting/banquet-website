import { NextResponse } from 'next/server'

export class ApiRouteError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function badRequest(message: string) {
  return new ApiRouteError(400, 'BAD_REQUEST', message)
}

export function unauthorized(message = 'Authentication required') {
  return new ApiRouteError(401, 'UNAUTHORIZED', message)
}

export function forbidden(
  message = 'You do not have permission to perform this action',
) {
  return new ApiRouteError(403, 'FORBIDDEN', message)
}

export function notFound(message = 'Resource not found') {
  return new ApiRouteError(404, 'NOT_FOUND', message)
}

export function conflict(message: string) {
  return new ApiRouteError(409, 'CONFLICT', message)
}

export function tooManyRequests(message: string) {
  return new ApiRouteError(429, 'TOO_MANY_REQUESTS', message)
}

export function handleApiError(err: unknown) {
  if (err instanceof ApiRouteError) {
    return NextResponse.json(
      { error: { code: err.code, message: err.message } },
      { status: err.status },
    )
  }

  // PostgreSQL exclusion constraint violation (concurrent double booking)
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === '23P01'
  ) {
    return NextResponse.json(
      {
        error: {
          code: 'CONFLICT',
          message:
            'Concurrent booking conflict: this hall and time slot was just occupied',
        },
      },
      { status: 409 },
    )
  }

  console.error('[API Error]', err)
  return NextResponse.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    },
    { status: 500 },
  )
}
