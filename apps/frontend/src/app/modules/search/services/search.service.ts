import { Inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { EMPTY, Observable } from 'rxjs'
import { expand, map, reduce } from 'rxjs/operators'
import { Post, PostList } from '../../../models/Post'
import { API_URL } from '../../../api-url'
import { limitedOnServer } from '../../../timeout.interceptor'

// The most posts that the API gives in one answer.
const PAGE_SIZE = 100
// Stops the loop of getAllPosts if the API never reports the last page: 2000 posts, far more than any author or label has.
const MAX_PAGES = 20

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(private http: HttpClient, @Inject(API_URL) private apiURL: string) {}

  queryTerm(term: string): Observable<Post[]> {
    return this.http
      .get<PostList>(`${this.apiURL}/posts/search?limit=20&q=${encodeURIComponent(term)}`, limitedOnServer)
      .pipe(map((list) => list.items))
  }

  queryLabel(labelID: number): Observable<Post[]> {
    return this.getAllPosts(`${this.apiURL}/labels/${labelID}/posts`)
  }

  queryAuthor(authorID: number): Observable<Post[]> {
    return this.getAllPosts(`${this.apiURL}/authors/${authorID}/posts`)
  }

  private getAllPosts(url: string): Observable<Post[]> {
    return this.getPage(url).pipe(
      expand(({ pageInfo }, index) => (pageInfo.hasPreviousPage && index + 1 < MAX_PAGES ? this.getPage(url, pageInfo.endCursor) : EMPTY)),
      reduce((posts, list) => [...posts, ...list.items], [] as Post[])
    )
  }

  private getPage(url: string, before?: string): Observable<PostList> {
    const cursor = before ? `&before=${encodeURIComponent(before)}` : ''
    return this.http.get<PostList>(`${url}?limit=${PAGE_SIZE}${cursor}`, limitedOnServer)
  }
}
