export function createPostHogClient() {
  return null;
}

export function getPostHogDistinctId(request: Request, fallback: string) {
  return fallback;
}

export async function captureServerEvent(
  _request: Request,
  _event: string,
  _properties: Record<string, unknown>,
  _fallbackDistinctId: string
) {
  // PostHog disabled
}

export async function captureServerException(
  _request: Request,
  _error: unknown,
  _fallbackDistinctId: string
) {
  // PostHog disabled
}
