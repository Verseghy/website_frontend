import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { API_URL } from '../../api-url'
import { Post } from '../../models/Post'
import { ArchiveService, Stats } from './archive.service'

describe('ArchiveService', () => {
  let service: ArchiveService
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: API_URL, useValue: 'https://api.example/api/v1' }],
    })
    service = TestBed.inject(ArchiveService)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('lists the months', () => {
    const months = [{ year: 2026, month: 10, count: 12 }]
    let stats: Stats[]
    service.getArchives().subscribe((value) => (stats = value))
    http.expectOne('https://api.example/api/v1/archive').flush(months)

    expect(stats).toEqual(months)
  })

  it('lists the posts of a month', () => {
    let posts: Post[]
    service.getDetailedArchives({ year: 2026, month: 9 }).subscribe((value) => (posts = value))
    http.expectOne('https://api.example/api/v1/archive/2026/9').flush([{ id: 612, title: 'Tanévnyitó ünnepség' }])

    expect(posts.map((post) => post.id)).toEqual([612])
  })

  it('passes on the status of an error', () => {
    const statuses: number[] = []
    service.getArchives().subscribe({ error: (error) => statuses.push(error.status) })
    http.expectOne('https://api.example/api/v1/archive').error(new ErrorEvent('error'))
    service.getDetailedArchives({ year: 2026, month: 13 }).subscribe({ error: (error) => statuses.push(error.status) })
    http
      .expectOne('https://api.example/api/v1/archive/2026/13')
      .flush({ error: 'invalid_date' }, { status: 400, statusText: 'Bad Request' })

    expect(statuses).toEqual([0, 400])
  })
})
