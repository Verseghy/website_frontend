import { HttpContext, HttpContextToken, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { timeout } from 'rxjs/operators'

const LIMITED = new HttpContextToken<boolean>(() => false)

/**
 * Options for a request that a page can do without in the server rendering: the lists of the home page, the search and the
 * archive. The server sends a page only when its requests have ended. If the API does not answer a request with these options
 * in time, the page goes out without the list, and the browser asks for it itself.
 *
 * Requests without them have no limit. The server has to wait for a post, because it would send the 404 page instead, and
 * for the menu of /information, because the address of the first page comes from it.
 */
export const limitedOnServer = { context: new HttpContext().set(LIMITED, true) }

// Keep it well under the 5 seconds in which the liveness probe of the deployment expects the home page: otherwise an API that
// hangs would restart the site again and again.
export const REQUEST_TIMEOUT = 2000

/** Ends the requests with limitedOnServer after REQUEST_TIMEOUT. Only the server has it, the browser waits as long as it takes. */
@Injectable()
export class TimeoutInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const response = next.handle(request)
    return request.context.get(LIMITED) ? response.pipe(timeout(REQUEST_TIMEOUT)) : response
  }
}
