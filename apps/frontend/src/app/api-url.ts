import { DOCUMENT } from '@angular/common'
import { inject, InjectionToken } from '@angular/core'
import { environment } from '../environments/environment'

// The address of the REST API is a setting of the running server, so that one image can serve production and staging:
// the environment variable API_URL replaces environment.apiURL. server.ts writes it into index.html as a meta element.
// Every page starts from that file, also the ones that the server does not render (/misc/diaktoll and the pages that the
// service worker opens), so the server rendering and the browser both read the address from the document.
const META_NAME = 'api-url'

/** The base address of the REST API, without a slash at its end. */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).head.querySelector(`meta[name="${META_NAME}"]`)?.getAttribute('content') || environment.apiURL,
})

/**
 * Checks the value of the environment variable API_URL.
 *
 * @param value the value of the variable; nothing or an empty text means that it is not set
 * @returns the address without a slash at its end, or undefined when the variable is not set
 */
export function parseApiURL(value: string | undefined): string | undefined {
  if (!value) return undefined

  const url = tryParseURL(value)
  // The message leaves the value out, because it may hold a password.
  if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password || /[?#]/.test(url.href)) {
    throw new Error(
      'API_URL must be an absolute http or https address without a user name, a query and a fragment, such as https://example.org/api/v1'
    )
  }

  return url.href.replace(/\/+$/, '')
}

function tryParseURL(value: string): URL | undefined {
  try {
    return new URL(value)
  } catch {
    return undefined
  }
}

/**
 * Writes the address of the API into index.html, where API_URL finds it.
 *
 * @param html the content of index.html
 * @param apiURL the address that parseApiURL returned
 */
export function addApiURL(html: string, apiURL: string): string {
  if (!html.includes('</head>')) throw new Error('index.html has no </head>, so the address of the API cannot be added to it')

  const content = apiURL.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return html.replace('</head>', () => `<meta name="${META_NAME}" content="${content}"></head>`)
}
