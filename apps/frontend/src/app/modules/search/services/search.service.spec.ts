import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { API_URL } from '../../../api-url'
import { Post, PostList } from '../../../models/Post'
import { SearchService } from './search.service'

const page = (ids: number[], endCursor: string | null, hasPreviousPage: boolean): PostList => ({
  items: ids.map((id) => ({ id } as Post)),
  pageInfo: { endCursor, hasPreviousPage },
})

describe('SearchService', () => {
  let service: SearchService
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: API_URL, useValue: 'https://api.example/api/v1' }],
    })
    service = TestBed.inject(SearchService)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('searches for a term, every character of it encoded', () => {
    let ids: number[]
    service.queryTerm('C# + 50% & őszi?').subscribe((posts) => (ids = posts.map((post) => post.id)))
    http
      .expectOne('https://api.example/api/v1/posts/search?limit=20&q=C%23%20%2B%2050%25%20%26%20%C5%91szi%3F')
      .flush(page([3, 2], '2026-01-01#2', true))

    expect(ids).toEqual([3, 2])
  })

  const lists = [
    { name: 'an author', path: 'authors/7/posts', query: () => service.queryAuthor(7) },
    { name: 'a label', path: 'labels/9/posts', query: () => service.queryLabel(9) },
  ]
  lists.forEach(({ name, path, query }) => {
    const url = `https://api.example/api/v1/${path}?limit=100`

    describe(`posts of ${name}`, () => {
      it('come together from every page', () => {
        let ids: number[]
        query().subscribe((posts) => (ids = posts.map((post) => post.id)))
        http.expectOne(url).flush(page([9, 8], '2026-02-13#8', true))
        http.expectOne(`${url}&before=2026-02-13%238`).flush(page([7, 6], '2026-01-01#6', true))
        expect(ids).toBeUndefined()
        http.expectOne(`${url}&before=2026-01-01%236`).flush(page([5], '2025-12-31#5', false))

        expect(ids).toEqual([9, 8, 7, 6, 5])
      })

      it('may be none', () => {
        let ids: number[]
        query().subscribe((posts) => (ids = posts.map((post) => post.id)))
        http.expectOne(url).flush(page([], null, false))

        expect(ids).toEqual([])
      })

      it('end after 20 pages, even if the API never reports the last one', () => {
        let posts: Post[]
        query().subscribe((value) => (posts = value))
        for (let i = 0; i < 20; i++) {
          http.expectOne((request) => request.urlWithParams.startsWith(url)).flush(page([1], '2026-01-01#1', true))
        }

        expect(posts.length).toBe(20)
      })

      it('are not asked for any more after the visitor has left', () => {
        const subscription = query().subscribe()
        http.expectOne(url).flush(page([9], '2026-02-13#9', true))
        const second = http.expectOne(`${url}&before=2026-02-13%239`)
        subscription.unsubscribe()

        expect(second.cancelled).toBeTrue()
      })

      it('pass on the status of an error, also of a later page', () => {
        const statuses: number[] = []
        query().subscribe({ error: (error) => statuses.push(error.status) })
        http.expectOne(url).flush({ error: 'not_found' }, { status: 404, statusText: 'Not Found' })
        query().subscribe({ error: (error) => statuses.push(error.status) })
        http.expectOne(url).flush(page([9], '2026-02-13#9', true))
        http.expectOne(`${url}&before=2026-02-13%239`).error(new ErrorEvent('error'))

        expect(statuses).toEqual([404, 0])
      })
    })
  })
})
