import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { ErrorHandler } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { API_URL } from '../../../api-url'
import { Post, PostList } from '../../../models/Post'
import { RequestService } from './request.service'

const first = 'https://api.example/api/v1/posts?limit=20'

const page = (ids: number[], endCursor: string | null, hasPreviousPage: boolean): PostList => ({
  items: ids.map((id) => ({ id } as Post)),
  pageInfo: { endCursor, hasPreviousPage },
})

describe('RequestService of the home page', () => {
  let service: RequestService
  let http: HttpTestingController
  let errorHandler: jasmine.SpyObj<ErrorHandler>
  let ids: number[]
  let hasPreviousPage: boolean

  beforeEach(() => {
    errorHandler = jasmine.createSpyObj('ErrorHandler', ['handleError'])
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: API_URL, useValue: 'https://api.example/api/v1' },
        { provide: ErrorHandler, useValue: errorHandler },
      ],
    })
    service = TestBed.inject(RequestService)
    http = TestBed.inject(HttpTestingController)
    ids = undefined
    hasPreviousPage = undefined
  })

  afterEach(() => http.verify())

  // Subscribes as the template does, and gives back a function that leaves the page.
  const open = () => {
    const posts = service.listPosts().subscribe((list) => (ids = list.map((post) => post.id)))
    const more = service.hasPreviousPage().subscribe((value) => (hasPreviousPage = value))
    return () => {
      posts.unsubscribe()
      more.unsubscribe()
    }
  }

  it('asks once for the newest posts', () => {
    open()
    http.expectOne(first).flush(page([9, 8], '2026-09-01#8', true))

    expect(ids).toEqual([9, 8])
    expect(hasPreviousPage).toBeTrue()
  })

  it('adds the older posts until the last page', () => {
    open()
    http.expectOne(first).flush(page([9, 8], '2026-09-01#8', true))
    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%238`).flush(page([12, 5], '2026-08-01#5', true))
    service.fetchMore()
    http.expectOne(`${first}&before=2026-08-01%235`).flush(page([4], '2026-07-01#4', false))

    expect(ids).toEqual([9, 8, 12, 5, 4])
    expect(hasPreviousPage).toBeFalse()

    service.fetchMore()
    http.expectNone(() => true)
  })

  it('does not ask for a page twice at once', () => {
    open()
    service.fetchMore()
    http.expectOne(first).flush(page([9], '2026-09-01#9', true))
    service.fetchMore()
    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%239`).flush(page([8], '2026-08-01#8', false))

    expect(ids).toEqual([9, 8])
  })

  it('keeps the posts when a request for more fails, and asks for the same page again', () => {
    open()
    http.expectOne(first).flush(page([9], '2026-09-01#9', true))
    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%239`).flush({ error: 'internal_server_error' }, { status: 500, statusText: 'x' })

    expect(ids).toEqual([9])
    expect(hasPreviousPage).toBeTrue()
    expect(errorHandler.handleError).toHaveBeenCalledOnceWith(jasmine.objectContaining({ status: 500 }))

    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%239`).flush(page([8], '2026-08-01#8', false))
    expect(ids).toEqual([9, 8])
  })

  it('opens with the newest posts again, also after the last page', () => {
    const leave = open()
    http.expectOne(first).flush(page([9], '2026-09-01#9', true))
    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%239`).flush(page([8], '2026-08-01#8', false))
    leave()

    open()
    http.expectOne(first).flush(page([10, 9], '2026-09-01#9', true))
    expect(ids).toEqual([10, 9])
    service.fetchMore()
    http.expectOne(`${first}&before=2026-09-01%239`)
  })

  it('cancels the running request when the visitor leaves', () => {
    const leave = open()
    http.expectOne(first).flush(page([9], '2026-09-01#9', true))
    service.fetchMore()
    const request = http.expectOne(`${first}&before=2026-09-01%239`)
    leave()

    expect(request.cancelled).toBeTrue()
  })

  it('passes on the failure of the first request, and tries again on the next visit', () => {
    let status: number
    service.listPosts().subscribe({ error: (error) => (status = error.status) })
    http.expectOne(first).error(new ErrorEvent('error'))
    expect(status).toBe(0)

    open()
    http.expectOne(first).flush(page([9], '2026-09-01#9', false))
    expect(ids).toEqual([9])
  })

  it('shows an empty list', () => {
    open()
    http.expectOne(first).flush(page([], null, false))

    expect(ids).toEqual([])
    expect(hasPreviousPage).toBeFalse()
  })

  it('asks once for the featured posts', () => {
    const posts$ = service.listFeaturedPosts()
    let featured: Post[]
    posts$.subscribe()
    posts$.subscribe((posts) => (featured = posts))
    http.expectOne('https://api.example/api/v1/posts?featured=true&limit=20').flush(page([7, 3], '2026-01-01#3', false))

    expect(featured.map((post) => post.id)).toEqual([7, 3])
  })
})
