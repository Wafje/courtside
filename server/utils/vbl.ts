/**
 * The only place that talks to the VBL (wisseq) API. See docs/vbl-api.md.
 */

const VBL_API = 'https://vblcb.wisseq.eu/VBLCB_WebService/data'

/**
 * Token sent to VBL. Anonymous access uses the literal `na`.
 * Phase 6 (login) replaces this with the signed-in user's token.
 */
const vblToken = () => 'na'

/**
 * Cache settings for the API routes. Bump `CACHE_VERSION` whenever a normalizer's output
 * changes shape, so cached responses in the old shape are not served after a deploy
 * (or from `.data/` in development).
 */
const CACHE_VERSION = '7'
export const vblCache = (name: string, maxAgeSeconds: number) => ({
  name: `vbl-${name}`,
  maxAge: maxAgeSeconds,
  swr: true,
  integrity: CACHE_VERSION,
})

/** GUIDs look like `BVBL1441`, `BVBL1441HSE  1` or `BVBL26279150WVHSE31AJE`. */
const GUID_PATTERN = /^BVBL[A-Z0-9 ]{1,40}$/i

/** Read and validate a GUID route parameter (decoded, so team GUIDs keep their spaces). */
export const getGuidParam = (event: Parameters<typeof getRouterParam>[0], name = 'id'): string => {
  const value = getRouterParam(event, name, { decode: true })
  if (!value || !GUID_PATTERN.test(value)) {
    throw createError({ statusCode: 400, statusMessage: `Invalid ${name}` })
  }
  return value
}

const upstreamError = (endpoint: string, cause: unknown) =>
  createError({ statusCode: 502, statusMessage: `VBL request failed: ${endpoint}`, cause })

/** GET a VBL endpoint with query parameters. */
export const vblGet = async <T>(endpoint: string, query: Record<string, string>): Promise<T | null> => {
  try {
    return await $fetch<T | null>(`${VBL_API}/${endpoint}`, { query })
  }
  catch (cause) {
    throw upstreamError(endpoint, cause)
  }
}

/** PUT a VBL "DWF" endpoint (digital score sheet), which takes the token in a header and in the body. */
export const vblPut = async <T>(endpoint: string, body: Record<string, string>): Promise<T | null> => {
  const token = vblToken()
  try {
    return await $fetch<T | null>(`${VBL_API}/${endpoint}`, {
      method: 'PUT',
      headers: { Authorization: token },
      body: { AuthHeader: token, WQVer: 'ddc1.0', CRUD: 'R', ...body },
    })
  }
  catch (cause) {
    throw upstreamError(endpoint, cause)
  }
}

export const notFound = (what: string) => createError({ statusCode: 404, statusMessage: `${what} not found` })
