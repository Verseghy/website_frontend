import { ErrorHandler, Inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { EMPTY, Observable, Subject } from 'rxjs'
import { catchError, exhaustMap, expand, filter, map, scan, shareReplay, take } from 'rxjs/operators'
import { Post, PostList } from '../../../models/Post'
import { API_URL } from '../../../api-url'
import { limitedOnServer } from '../../../timeout.interceptor'

@Injectable({
  providedIn: 'root',
})
export class RequestService {
  private more$ = new Subject<void>()

  // The pages loaded so far, as one list. After each page it waits for fetchMore() to ask for the next one; calls during
  // a request are ignored, and after a failed request the next call asks for the same page again. All subscribers share
  // the list. When the last of them has left, it is dropped, so the home page always opens with the newest posts.
  private list$ = this.getPage().pipe(
    expand(({ pageInfo }) =>
      this.more$.pipe(
        filter(() => pageInfo.hasPreviousPage),
        exhaustMap(() => this.getPage(pageInfo.endCursor).pipe(catchError((error) => this.reportError(error)))),
        take(1)
      )
    ),
    scan((list, page) => ({ items: [...list.items, ...page.items], pageInfo: page.pageInfo })),
    shareReplay({ bufferSize: 1, refCount: true })
  )

  constructor(private http: HttpClient, @Inject(API_URL) private apiURL: string, private errorHandler: ErrorHandler) {}

  async fetchMore() {
    this.more$.next()
  }

  hasPreviousPage(): Observable<boolean> {
    return this.list$.pipe(map((list) => list.pageInfo.hasPreviousPage))
  }

  listPosts(): Observable<Post[]> {
    return this.list$.pipe(map((list) => list.items))
  }

  listFeaturedPosts(): Observable<Post[]> {
    return this.http.get<PostList>(`${this.apiURL}/posts?featured=true&limit=20`, limitedOnServer).pipe(
      map((list) => list.items),
      shareReplay(1) // the component subscribes twice
    )
  }

  private getPage(before?: string): Observable<PostList> {
    const cursor = before ? `&before=${encodeURIComponent(before)}` : ''
    return this.http.get<PostList>(`${this.apiURL}/posts?limit=20${cursor}`, limitedOnServer)
  }

  private reportError(error: any): Observable<never> {
    this.errorHandler.handleError(error)
    return EMPTY
  }
}
