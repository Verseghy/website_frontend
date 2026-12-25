import { DOCUMENT } from '@angular/common'
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { environment } from '../environments/environment'
import { addApiURL, API_URL, parseApiURL } from './api-url'
import { ArchiveService } from './modules/archive/archive.service'

const index = '<!DOCTYPE html><html lang="hu"><head><title>Teszt</title></head><body><verseghy-root></verseghy-root></body></html>'

const provideDocument = (html: string) => {
  TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: DOCUMENT, useValue: new DOMParser().parseFromString(html, 'text/html') }],
  })
}

describe('parseApiURL (server)', () => {
  it('leaves the default when the variable is not set', () => {
    expect(parseApiURL(undefined)).toBeUndefined()
    expect(parseApiURL('')).toBeUndefined()
  })

  it('takes http and https addresses, without a slash at the end', () => {
    expect(parseApiURL('https://api.example/api/v1')).toBe('https://api.example/api/v1')
    expect(parseApiURL('http://localhost:5150/api/v1/')).toBe('http://localhost:5150/api/v1')
    expect(parseApiURL('https://api.example')).toBe('https://api.example')
  })

  const refused = [
    'api.example/api/v1',
    '/api/v1',
    ' ',
    'javascript:alert(1)',
    'ftp://api.example/api/v1',
    'https://',
    'https://user:secret@api.example/api/v1',
    'https://api.example/api/v1?key=secret',
    'https://api.example/api/v1#secret',
    'https://api.example/api/v1?',
    'https://api.example/api/v1#',
  ]
  refused.forEach((value) => {
    it(`refuses "${value}" and does not repeat it`, () => {
      expect(() => parseApiURL(value)).toThrowMatching(
        (error: Error) => /^API_URL must be an absolute http or https address/.test(error.message) && !error.message.includes('secret')
      )
    })
  })
})

describe('addApiURL (server) and API_URL (server rendering and browser)', () => {
  it('uses the default address when the page has none', () => {
    provideDocument(index)
    expect(TestBed.inject(API_URL)).toBe(environment.apiURL)
  })

  it('hands the address over in the page', () => {
    provideDocument(addApiURL(index, 'https://api.example/api/v1'))
    expect(TestBed.inject(API_URL)).toBe('https://api.example/api/v1')
  })

  it('escapes the address', () => {
    const address = `https://api.example/a&amp;b"><script>alert(1)</script>$&$'/v1`
    const html = addApiURL(index, address)

    expect(html).not.toContain('<script>')
    provideDocument(html)
    expect(TestBed.inject(API_URL)).toBe(address)
  })

  it('refuses an index.html that it cannot change', () => {
    expect(() => addApiURL('<html></html>', 'https://api.example/api/v1')).toThrowError(/index\.html has no <\/head>/)
  })

  it('does not take an address from the content of the page', () => {
    provideDocument(index.replace('<verseghy-root>', '<verseghy-root><meta name="api-url" content="https://other.example">'))
    expect(TestBed.inject(API_URL)).toBe(environment.apiURL)
  })

  it('reaches the requests', () => {
    provideDocument(addApiURL(index, 'https://api.example/api/v1'))
    TestBed.inject(ArchiveService).getArchives().subscribe()
    expect(TestBed.inject(HttpTestingController).match('https://api.example/api/v1/archive').length).toBe(1)
  })
})
