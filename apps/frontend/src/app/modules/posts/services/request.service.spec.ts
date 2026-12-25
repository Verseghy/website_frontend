import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { API_URL } from '../../../api-url'
import { Post } from '../../../models/Post'
import { RequestService } from './request.service'

describe('RequestService of the posts', () => {
  let service: RequestService
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: API_URL, useValue: 'https://api.example/api/v1' }],
    })
    service = TestBed.inject(RequestService)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('reads a post', () => {
    let post: Post
    service.getPostById(612).subscribe((value) => (post = value))
    http.expectOne('https://api.example/api/v1/posts/612').flush({ id: 612, title: 'Tanévnyitó ünnepség' })

    expect(post.title).toBe('Tanévnyitó ünnepség')
  })

  it('passes on the status of an error', () => {
    let status: number
    service.getPostById(612).subscribe({ error: (error) => (status = error.status) })
    http.expectOne('https://api.example/api/v1/posts/612').flush({ error: 'not_found' }, { status: 404, statusText: 'Not Found' })

    expect(status).toBe(404)
  })

  it('reads a draft with its token', () => {
    let post: Post
    service.getPostByIdPreview(600, 'a+b/c#d&e=ő%').subscribe((value) => (post = value))
    http.expectOne('https://api.example/api/v1/posts/600?token=a%2Bb%2Fc%23d%26e%3D%C5%91%25').flush({ id: 600 })

    expect(post.id).toBe(600)
  })

  it('leaves the token out of an error', () => {
    let error: any
    service.getPostByIdPreview(600, 'titok').subscribe({ error: (value) => (error = value) })
    http.expectOne('https://api.example/api/v1/posts/600?token=titok').flush({ error: 'not_found' }, { status: 404, statusText: 'x' })

    expect(error).toEqual({ status: 404 })
  })
})
