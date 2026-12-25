import { HTTP_INTERCEPTORS } from '@angular/common/http'
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { fakeAsync, TestBed, tick } from '@angular/core/testing'
import { Apollo, APOLLO_OPTIONS, gql } from 'apollo-angular'
import { HttpLink } from 'apollo-angular/http'
import { InMemoryCache } from '@apollo/client/core'
import { Observable } from 'rxjs'
import { API_URL } from './api-url'
import { ArchiveService } from './modules/archive/archive.service'
import { RequestService as HomeService } from './modules/home/services/request.service'
import { RequestService as PostsService } from './modules/posts/services/request.service'
import { SearchService } from './modules/search/services/search.service'
import { REQUEST_TIMEOUT, TimeoutInterceptor } from './timeout.interceptor'

describe('TimeoutInterceptor', () => {
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: HTTP_INTERCEPTORS, useClass: TimeoutInterceptor, multi: true },
        { provide: API_URL, useValue: 'https://api.example/api/v1' },
        {
          provide: APOLLO_OPTIONS,
          useFactory: (link: HttpLink) => ({ cache: new InMemoryCache(), link: link.create({ uri: 'https://api.example/graphql' }) }),
          deps: [HttpLink],
        },
      ],
    })
    http = TestBed.inject(HttpTestingController)
  })

  const limited: { name: string; query: () => Observable<unknown> }[] = [
    { name: 'the posts of the home page', query: () => TestBed.inject(HomeService).listPosts() },
    { name: 'the featured posts', query: () => TestBed.inject(HomeService).listFeaturedPosts() },
    { name: 'the months of the archive', query: () => TestBed.inject(ArchiveService).getArchives() },
    { name: 'a search', query: () => TestBed.inject(SearchService).queryTerm('őszi') },
    { name: 'the posts of an author', query: () => TestBed.inject(SearchService).queryAuthor(7) },
    { name: 'the posts of a label', query: () => TestBed.inject(SearchService).queryLabel(9) },
  ]
  limited.forEach(({ name, query }) => {
    it(`does not wait for ${name} longer than the limit`, fakeAsync(() => {
      let error: Error
      query().subscribe({ error: (value) => (error = value) })
      const request = http.expectOne(() => true)

      tick(REQUEST_TIMEOUT - 1)
      expect(error).toBeUndefined()
      expect(request.cancelled).toBeFalse()
      tick(1)
      expect(error.name).toBe('TimeoutError')
      expect(request.cancelled).toBeTrue()
    }))
  })

  it('hands on an answer that comes in time', fakeAsync(() => {
    const months = [{ year: 2026, month: 10, count: 12 }]
    let stats: unknown
    TestBed.inject(ArchiveService)
      .getArchives()
      .subscribe((value) => (stats = value))
    tick(REQUEST_TIMEOUT - 1)
    http.expectOne(() => true).flush(months)
    tick(REQUEST_TIMEOUT)

    expect(stats).toEqual(months)
  }))

  // Without its post, a post page would be the 404 page. Without the menu, /information would never get an address.
  const unlimited: { name: string; body: unknown; query: () => Observable<unknown> }[] = [
    { name: 'a post', body: { id: 612 }, query: () => TestBed.inject(PostsService).getPostById(612) },
    { name: 'the preview of a post', body: { id: 612 }, query: () => TestBed.inject(PostsService).getPostByIdPreview(612, 'titok') },
    {
      name: 'the GraphQL API',
      body: { data: { menu: [] } },
      query: () => TestBed.inject(Apollo).query({ query: gql('query { menu { slug } }') }),
    },
  ]
  unlimited.forEach(({ name, body, query }) => {
    it(`waits for ${name} as long as it takes`, fakeAsync(() => {
      const results: unknown[] = []
      query().subscribe({ next: (value) => results.push(value), error: (error) => results.push(error) })
      tick()
      const request = http.expectOne(() => true)

      tick(10 * REQUEST_TIMEOUT)
      expect(request.cancelled).toBeFalse()
      request.flush(body)
      tick()
      expect(results).toEqual([jasmine.objectContaining(body as object)])
    }))
  })
})
